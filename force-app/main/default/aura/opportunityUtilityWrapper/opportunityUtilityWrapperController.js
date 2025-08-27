({
    
	myAction : function(component, event, helper) {
		
	},
    
    handleOpenUtility: function(component, event, helper) {
        let utilityAPI = component.find("utilityAPI");
        console.log('utilityAPI '+utilityAPI);
        utilityAPI.openUtility()
            .then(() => {
                console.log("Utility opened successfully!");
            })
            .catch(error => {
                console.error("Error opening utility: ", error);
            });
    },
                
    handleCloseUtility: function(component, event, helper) {
        let utilityAPI = component.find("utilityAPI");
        console.log('utilityAPI '+utilityAPI);
        utilityAPI.minimizeUtility()   // This closes the utility bar item
            .then(() => {
                console.log('Utility bar closed successfully');
            })
            .catch(error => {
                console.error('Error closing utility:', error);
            });
    }
})