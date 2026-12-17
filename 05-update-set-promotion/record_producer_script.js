// Lab 02 - Record Producer script: "Report a Network Issue"
// Paste into the Script field of the record producer.
// Variable names must match exactly: location, issue_details, urgency

(function () {
    current.category = 'network';
    current.short_description = 'Network issue: ' + producer.location;
    current.description = producer.issue_details;     // satisfies the Data Policy
    current.urgency = producer.urgency;
    current.caller_id = gs.getUserID();
})();
