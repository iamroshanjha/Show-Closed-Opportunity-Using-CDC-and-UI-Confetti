public with sharing class OpportunityNotificationController {
    @AuraEnabled(cacheable=true)
    public static Boolean isNotificationUser(Id userId) {
        // Check if user is part of a specific Permission Set
        // Check if user is of certain Persona / Profile
		// As of now this is returned true for all the users.
		return true;
    }
	 @AuraEnabled(cacheable=true)
	public static Opportunity getOpportunityDetails(Id oppId) {
        return [
            SELECT Id, Name, StageName, Amount, CloseDate, Owner.Name,LastModifiedBy.Name,LastModifiedDate,LastModifiedById
            FROM Opportunity
            WHERE Id = :oppId
        ];
    }

}