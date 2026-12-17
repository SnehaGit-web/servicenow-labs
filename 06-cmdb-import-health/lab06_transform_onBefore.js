// Lab 06 - Transform Map "onBefore" script
// Source: u_lab06_cmdb_servers  ->  Target: cmdb_ci_server
// Coalesce: serial_number only (set Coalesce = true on that field map)
// Column names assume the CSV headers became u_name, u_serial_number,
// u_ip_address, u_os, u_ram, u_cpu_count. Check the Column name list on your
// import table and edit if they differ.

(function runTransformScript(source, map, log, target /*undefined onStart*/ ) {

    var name   = (source.u_name + '').trim().toLowerCase();
    var serial = (source.u_serial_number + '').trim();
    var ip     = (source.u_ip_address + '').trim();
    var os     = (source.u_os + '').trim();

    // 1. Skip rows with no serial number (it is the coalesce key)
    if (!serial) {
        log.warn('Lab06 skipped ' + name + ': serial number is blank');
        ignore = true;
        return;
    }

    // 2. Skip rows with an invalid IPv4 address (blank is allowed)
    if (ip) {
        var m = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
        var valid = m && m.slice(1).every(function (octet) {
            return parseInt(octet, 10) <= 255;
        });
        if (!valid) {
            log.warn('Lab06 skipped ' + name + ': invalid IP "' + ip + '"');
            ignore = true;
            return;
        }
    }

    // 3. Normalise the SOURCE values; the field maps copy them to the target
    //    (cleaning "target" here would be overwritten by the field maps)
    source.u_name          = name;
    source.u_serial_number = serial;
    source.u_ip_address    = ip;
    source.u_os            = os;

})(source, map, log, target);
