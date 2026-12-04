# Spec Delta

## ADDED Requirements

### Requirement: Consumers get the colour role table

The usage skill `skills/purpose-ui/SKILL.md` and the Theming guide SHALL list each colour role with its meaning and the purposes and components it paints: primary for the main step, links and the current place; secondary for adding and organising; accent for selected, current and new; neutral for tools and chrome; default and ghost for stepping back; info, success, warning and error for outcomes only.

#### Scenario: Agent reads the skill

- **WHEN** an agent reads the `Purpose values` section of the usage skill
- **THEN** it finds which role each action purpose uses and what each role means

### Requirement: One solid primary action per region

The usage skill and the Theming guide SHALL state that a page header, a form or a dialog holds at most one solid primary action, and that other actions use a purpose that renders soft or plain.

#### Scenario: Form footer

- **WHEN** a form shows Save, Cancel and Delete
- **THEN** the documented pattern is `save` (solid primary), `cancel` (default) and `delete` (soft error)
