// Lab 02 - Record Producer script v2: "Report a Network Issue"
// Only change from v1: the short description wording.
// Variable names must match exactly: location, issue_details, urgency

(function () {
    current.category = 'network';
    current.short_description = 'Network issue reported at: ' + producer.location;
    current.description = producer.issue_details;     // satisfies the Data Policy
    current.urgency = producer.urgency;
    current.caller_id = gs.getUserID();
})();
