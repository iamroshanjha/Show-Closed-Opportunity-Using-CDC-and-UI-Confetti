import { LightningElement, track } from 'lwc';
import { subscribe, onError } from 'lightning/empApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import USER_ID from '@salesforce/user/Id';
import isNotificationUser from '@salesforce/apex/OpportunityNotificationController.isNotificationUser';
import getOpportunityDetails from '@salesforce/apex/OpportunityNotificationController.getOpportunityDetails';
import CONFETTI from '@salesforce/resourceUrl/confetti';
import { loadScript } from 'lightning/platformResourceLoader';


export default class OpportunityNotifications extends LightningElement {
    subscription = {};
    channelName = '/data/OpportunityChangeEvent';
    isUserPermitted = false;
    @track opportunityDetails=[];
    //@track opportunityDetails;
    @track showModal = false;
    confettiInitialized = false;
    isSingle=true;
    columns = [
        { label: 'Opportunity Name', fieldName: 'Name', type: 'text' },
        { label: 'Amount', fieldName: 'Amount', type: 'currency' },
        { label: 'Stage', fieldName: 'StageName', type: 'text' },
        { label: 'Closed By', fieldName: 'LastModifiedByName', type: 'text' },
        { label: 'Close Date', fieldName: 'FormattedDate', type: 'date' }
    ];

    closeModal() {
        this.showModal = false;
        this.opportunityDetails=[];
        //this.dispatchEvent(new CustomEvent('closeutility'));
    }   

    connectedCallback() {

        if (!this.confettiInitialized) {
            loadScript(this, CONFETTI)
                .then(() => {
                    console.log('Confetti library loaded');
                    this.confettiInitialized = true;
                })
                .catch(error => {
                    console.error('Error loading confetti', error);
                });
        }


        console.log('checking user perm.');
        // Check if the current user should get notifications
        isNotificationUser({ userId: USER_ID })
            .then(result => {
                this.isUserPermitted = result;
                console.log('checking user perm.',this.isUserPermitted);
                if (this.isUserPermitted) 
                {
                    this.subscribeToChanges();
                    this.registerErrorListener();
                }
            })
            .catch(error => {
                console.error('Error checking user permission:', error);
            });
    }

    subscribeToChanges() {
        const messageCallback = (response) => {
            console.log('New message received: ', JSON.stringify(response));
            const payload = response.data.payload;

            if (payload.ChangeEventHeader.changeType === 'UPDATE' && payload.StageName === 'Closed Won') {
                const oppId = payload.ChangeEventHeader.recordIds[0];

                // Call Apex to fetch full details
                if (oppId) {
                    getOpportunityDetails({ oppId: oppId }).then(result => {
                        //this.opportunityDetails = result;
                        this.opportunityDetails.push({ ...result, LastModifiedByName: result.LastModifiedBy.Name,
                        FormattedDate: new Date(result.LastModifiedDate).toLocaleDateString('en-GB', {day: '2-digit',month: 'short',year: 'numeric'}) });

                        console.log('this.opportunityDetails ',JSON.stringify(this.opportunityDetails));
                        this.showModal = true;
                        this.isSingle = this.opportunityDetails.length == 1;
                        //this.dispatchEvent(new CustomEvent('openutility')); //If you want to open in utility.
                        this.launchConfetti();
                        
                        // Show toast notification
                        //this.showToast(this.opportunityDetails]);
                    }).catch(error => {
                        console.error('Error fetching opportunity details:', error);
                    });
                }
                
            }
        };

        // Subscribe to the Opportunity CDC channel
        subscribe(this.channelName, -1, messageCallback).then(response => {
            console.log('Subscribed to channel:', JSON.stringify(response));
            this.subscription = response;
        });
    }

    showToast(opportunity) {
        const event = new ShowToastEvent({
            title: 'Opportunity Closed!',
            message: `The opportunity "${opportunity.Name}" with amount ₹${opportunity.Amount} has been closed by ${opportunity.LastModifiedBy.Name}.`,
            variant: 'success'
        });
        this.dispatchEvent(event);
    }

    registerErrorListener() {
        onError((error) => {
            console.error('Streaming API error:', JSON.stringify(error));
        });
    }

    launchConfetti() {
        console.log('confetti ',this.confettiInitialized);
        if (!this.confettiInitialized) return;

        // canvas-confetti exposes a global `confetti` function
        const duration = 3000;
        const end = Date.now() + duration;

        (function frame() {
            const timeLeft = end - Date.now();
            const particleCount = 50 * (timeLeft / duration);

            // Fire confetti from the center top
        window.confetti({
            particleCount: particleCount,
            angle: 90,       // straight down
            spread: 90,      // wider spread
            origin: { x: 0.5, y: 0.2 }, // center, slightly down from top
        });

        if (timeLeft > 0) {
            requestAnimationFrame(frame);
        }
        })();
    }
}