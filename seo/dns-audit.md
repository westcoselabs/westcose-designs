# WestCose Designs DNS audit

**December 22, 2026 at 4:36 pm Pacific** · [Production record](launch-record.md) · [Vercel domains](https://vercel.com/westcoselabs/westcose-designs/settings/domains)

The current setup uses six of the 55 records for the website, Google verification and transactional mail. Another 47 are retirement candidates. The last two define the old server's mail policy. Keep Bluehost's nameservers and provider-managed SOA in place while Bluehost hosts DNS. These infrastructure entries are outside the 55 records.

## What is delaying HTTPS

The DNS editor shows one root A record and one www CNAME, both matching Vercel. A full comparison of all 55 values with a fresh lookup on each Bluehost nameserver matched at 4:35 pm. Multiple samples still showed **two different answers for the same hostname**. These are intermittent responses from DNS, not two root records in the account.

At 4:36 pm, repeated nonrecursive queries to each server returned the following counts. Each response carried the authoritative flag. Zone serials, root and www were separate queries.

| Server | New root IP | Old root IP | New www target | Old www target | SOA |
| --- | ---: | ---: | ---: | ---: | --- |
| ns1.bluehost.com · 162.159.24.80 | 8 | 0 | 7 | 1 | 126122218 in 8 of 8 |
| ns2.bluehost.com · 162.159.25.175 | 6 | 2 | 6 | 2 | 126122218 in 8 of 8 |

The old responses advertise a four-hour TTL. A resolver can cache an old answer for four hours from **when it last received it**, even after the new TTL was set to 15 minutes. Bluehost lists [up to eight hours for individual record changes](https://www.bluehost.com/help/article/guide-dns-troubleshooting). The direct results warrant a provider synchronization check now. The reason for different answers inside the provider network is unconfirmed.

Vercel issued the www certificate. At audit time the apex still failed HTTPS validation. No competing apex CNAME, AAAA, HTTPS record, restrictive apex CAA or parent DS was found. The www target's CAA responses included Let's Encrypt. A nonexistent child name returned NXDOMAIN on both servers. The old ACME TXT record is under a different hostname. Removing calendar, FTP, mail and cPanel entries does not resolve conflicting answers for the apex. [Vercel's domain checks](https://vercel.com/docs/domains/working-with-domains/add-a-domain) focus on the records at the exact hostname in use.

### Bluehost follow-up

At 4:54 pm Pacific both servers returned the earlier SOA serial `126122216` once and the current serial `126122218` seven times each. Three of 16 A queries returned the retired IP. All 16 www queries returned the intended alias. The support representative confirmed the saved root address and supplied an editor screenshot. The other visible A records, `website-f0d8d39e` and `whm.website-f0d8d39e`, are distinct subdomains. The two SOA versions were reported to support at 4:55 pm. The inquiry was limited to a read-only synchronization check.

### Future DNS hosting

Bluehost can remain the registrar and handle renewals if [Vercel hosts DNS](https://vercel.com/docs/domains/managing-dns-records). At 4:49 pm the Vercel DNS inventory was empty. No nameservers were changed. Resolve the current outage first. Prepare and test the new zone and its ownership, web, mail and verification records before delegating. If any legacy records have unresolved dependencies, retain them through the transition and review them separately. Use the nameservers assigned to this specific domain. Check DNSSEC at the registrar and verify both zones remain functional during propagation. Keep the previous zone available for rollback.

### Support note for Bluehost

> Please check authoritative zone synchronization for westcosedesigns.com on all DNS nodes. At 2026-12-23 00:36 UTC, repeated nonrecursive authoritative requests to 162.159.25.175 returned the retired 162.241.252.140 with TTL 14400 twice out of eight requests, and the intended 216.150.1.1 with TTL 900 six times. Both nameservers also occasionally returned the old www alias to westcosedesigns.com instead of 06db01d6d3110358.vercel-dns-016.com. The editor shows the correct values, and the new SOA serial is 126122218. Please check for stale zone copies, confirm DNS will remain active without the former hosting plan, and advise on synchronization. Preserve all records, nameservers, domain registration and account settings.

## What to keep and what to retire

No additional DNS changes were made during this audit. The pre-cutover backup remains local at `output/recovery/bluehost-pre-cutover.json`. The inventory below omits verification tokens and public key material.

1. **Keep six.** The two Vercel records, [Google ownership verification](https://support.google.com/webmasters/answer/9008080) and the three [Resend domain records](https://resend.com/docs/dashboard/domains/introduction) serve the active site. Google Analytics uses the website tag and needs no additional DNS record.
2. **Review 22 under `website-f0d8d39e`.** These support a Bluehost installation and its subdomains. Retire the group once Bluehost confirms that no dependent site, verification or backup access still uses that namespace. Its SPF and ACME entries belong only to that host.
3. **Review 25 old service entries.** The cPanel, FTP and webmail aliases now follow the public website. Stop using those hostnames for old clients. Other entries still refer to the old server, calendars, address books and email clients. Retire after confirming there are no remaining dependencies. Remove the mail host only after changing any MX and client aliases that rely on it. Retire the old DKIM key after any previously signed messages have cleared.
4. **Replace two mail-policy records only after checking dependencies.** Gmail at westcose.co@gmail.com is independent of this domain. The website uses hello@briefs.westcosedesigns.com through Resend. If no mail, forwarding, reset address or sending system uses the bare domain, consider a [null MX](https://www.rfc-editor.org/rfc/rfc7505.html) at `@` with preference `0` and target `.` if supported, and replace the existing SPF value with `v=spf1 -all`. Simply deleting the MX can cause mail delivery attempts to fall back to the website IP. The existing [SPF](https://www.rfc-editor.org/rfc/rfc7208.html) includes `a`, `mx` and Bluehost's sender network. Replacing it would remove unnecessary authorizations. Keep one SPF policy per hostname. Leave Resend's distinct subdomain intact. Reverify Resend and both forms after any mail changes.
5. **Review DMARC separately.** No policy appeared at `_dmarc` or `_dmarc.briefs`. Inventory senders and confirm alignment before adding a monitoring policy. Avoid enforcement until legitimate traffic from the inquiry forms has been verified.

## All 55 records

| # | Action | Name | Type | Configured answer | TTL |
| ---: | --- | --- | --- | --- | ---: |
| 1 | Keep | `@` | A | `216.150.1.1` | 900 |
| 2 | Keep | `@` | TXT | `Google verification` | 14400 |
| 3 | Keep | `resend._domainkey.briefs` | TXT | `DKIM public key` | 900 |
| 4 | Keep | `rsend.briefs` | CNAME | `rsend.forge.rmta.net` | 900 |
| 5 | Keep | `send.briefs` | CNAME | `send.forge.rmta.net` | 900 |
| 6 | Keep | `www` | CNAME | `06db01d6d3110358.vercel-dns-016.com` | 900 |
| 7 | Review mail policy | `@` | MX | `0 mail.westcosedesigns.com` | 14400 |
| 8 | Review mail policy | `@` | TXT | `v=spf1 a mx include:websitewelcome.com ~all` | 14400 |
| 9 | Review old service | `_autodiscover._tcp` | SRV | `0 0 443 cpanelemaildiscovery.cpanel.net` | 14400 |
| 10 | Review old service | `_caldav._tcp` | SRV | `0 0 2079 box5717.bluehost.com` | 14400 |
| 11 | Review old service | `_caldav._tcp` | TXT | `path=/` | 14400 |
| 12 | Review old service | `_caldavs._tcp` | SRV | `0 0 2080 box5717.bluehost.com` | 14400 |
| 13 | Review old service | `_caldavs._tcp` | TXT | `path=/` | 14400 |
| 14 | Review old service | `_carddav._tcp` | SRV | `0 0 2079 box5717.bluehost.com` | 14400 |
| 15 | Review old service | `_carddav._tcp` | TXT | `path=/` | 14400 |
| 16 | Review old service | `_carddavs._tcp` | SRV | `0 0 2080 box5717.bluehost.com` | 14400 |
| 17 | Review old service | `_carddavs._tcp` | TXT | `path=/` | 14400 |
| 18 | Review old service | `_cpanel-dcv-test-record` | TXT | `ownership value` | 14400 |
| 19 | Review old service | `autoconfig` | A | `162.241.252.140` | 14400 |
| 20 | Review old service | `autodiscover` | A | `162.241.252.140` | 14400 |
| 21 | Review old service | `cpanel` | CNAME | `westcosedesigns.com` | 14400 |
| 22 | Review old service | `cpcalendars` | A | `162.241.252.140` | 14400 |
| 23 | Review old service | `cpcontacts` | A | `162.241.252.140` | 14400 |
| 24 | Review old service | `default._domainkey` | TXT | `DKIM public key` | 14400 |
| 25 | Review old service | `ftp` | CNAME | `westcosedesigns.com` | 14400 |
| 26 | Review old service | `imap` | CNAME | `mail.westcosedesigns.com` | 14400 |
| 27 | Review old service | `localhost` | A | `127.0.0.1` | 14400 |
| 28 | Review old service | `mail` | A | `162.241.252.140` | 14400 |
| 29 | Review old service | `pop` | CNAME | `mail.westcosedesigns.com` | 14400 |
| 30 | Review old service | `smtp` | CNAME | `mail.westcosedesigns.com` | 14400 |
| 31 | Review old service | `webdisk` | A | `162.241.252.140` | 14400 |
| 32 | Review old service | `webmail` | CNAME | `westcosedesigns.com` | 14400 |
| 33 | Review old service | `whm` | A | `162.241.252.140` | 14400 |
| 34 | Review old site | `_acme-challenge.website-f0d8d39e` | TXT | `ownership value` | 14400 |
| 35 | Review old site | `_autodiscover._tcp.website-f0d8d39e` | SRV | `0 0 443 cpanelemaildiscovery.cpanel.net` | 14400 |
| 36 | Review old site | `_caldav._tcp.website-f0d8d39e` | SRV | `0 0 2079 box5717.bluehost.com` | 14400 |
| 37 | Review old site | `_caldav._tcp.website-f0d8d39e` | TXT | `path=/` | 14400 |
| 38 | Review old site | `_caldavs._tcp.website-f0d8d39e` | SRV | `0 0 2080 box5717.bluehost.com` | 14400 |
| 39 | Review old site | `_caldavs._tcp.website-f0d8d39e` | TXT | `path=/` | 14400 |
| 40 | Review old site | `_carddav._tcp.website-f0d8d39e` | SRV | `0 0 2079 box5717.bluehost.com` | 14400 |
| 41 | Review old site | `_carddav._tcp.website-f0d8d39e` | TXT | `path=/` | 14400 |
| 42 | Review old site | `_carddavs._tcp.website-f0d8d39e` | SRV | `0 0 2080 box5717.bluehost.com` | 14400 |
| 43 | Review old site | `_carddavs._tcp.website-f0d8d39e` | TXT | `path=/` | 14400 |
| 44 | Review old site | `autoconfig.website-f0d8d39e` | A | `162.241.252.140` | 14400 |
| 45 | Review old site | `autodiscover.website-f0d8d39e` | A | `162.241.252.140` | 14400 |
| 46 | Review old site | `cpanel.website-f0d8d39e` | A | `162.241.252.140` | 14400 |
| 47 | Review old site | `cpcalendars.website-f0d8d39e` | A | `162.241.252.140` | 14400 |
| 48 | Review old site | `cpcontacts.website-f0d8d39e` | A | `162.241.252.140` | 14400 |
| 49 | Review old site | `default._domainkey.website-f0d8d39e` | TXT | `DKIM public key` | 14400 |
| 50 | Review old site | `webdisk.website-f0d8d39e` | A | `162.241.252.140` | 14400 |
| 51 | Review old site | `webmail.website-f0d8d39e` | A | `162.241.252.140` | 14400 |
| 52 | Review old site | `website-f0d8d39e` | A | `162.241.252.140` | 14400 |
| 53 | Review old site | `website-f0d8d39e` | TXT | `v=spf1 +a +mx +ip4:162.241.252.140 ~all` | 14400 |
| 54 | Review old site | `whm.website-f0d8d39e` | A | `162.241.252.140` | 14400 |
| 55 | Review old site | `www.website-f0d8d39e` | A | `162.241.252.140` | 14400 |
