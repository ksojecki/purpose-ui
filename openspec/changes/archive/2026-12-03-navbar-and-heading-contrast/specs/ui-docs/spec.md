## ADDED Requirements

### Requirement: Only a palette choice ends live mode

Picking a palette other than Custom from the Theme menu, on any page, SHALL end "Use on this site". A generator tab whose page still shows another palette SHALL leave live mode in place.

#### Scenario: Switch from a guide

- **WHEN** live mode is on and the reader picks Budget from the Theme menu on a guide, then Custom, then returns to the generator
- **THEN** "Use on this site" is unchecked

#### Scenario: Second tab

- **WHEN** live mode starts in one tab while another generator tab still shows Generic
- **THEN** the second tab leaves the restore point stored
