// Lab 01 - Transform Map "onBefore" script
// Table: your Import Set table (e.g. u_lab01_users)  ->  Target: sys_user
// Coalesce: user_name only (set Coalesce = true on that field map)
// Check your Import Set column names (u_user_name etc.) and edit if they differ.

(function runTransformScript(source, map, log, target /*undefined onStart*/ ) {

    var userName = (source.u_user_name + '').trim().toLowerCase();
    var lastName = (source.u_last_name + '').trim();
    var email    = (source.u_email + '').trim().toLowerCase();

    // 1. Reject rows with no last name
    if (!lastName) {
        log.warn('Lab01 skipped ' + userName + ': last name is blank');
        ignore = true;
        return;
    }

    // 2. Reject rows with an invalid email address
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        log.warn('Lab01 skipped ' + userName + ': invalid email "' + email + '"');
        ignore = true;
        return;
    }

    // 3. Normalise the SOURCE values; the field maps (which run after onBefore)
    //    copy them to the target, so cleaning target here would be overwritten.
    source.u_user_name  = userName;
    source.u_email      = email;
    source.u_first_name = (source.u_first_name + '').trim()
        .toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    source.u_title      = (source.u_title + '').trim();

})(source, map, log, target);
