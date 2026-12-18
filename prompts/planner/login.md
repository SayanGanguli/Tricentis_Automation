# Login Scenario Planning Prompt

Plan login functionality for the Tricentis Demo Web Shop at
https://demowebshop.tricentis.com/login. Cover successful login with valid
registered credentials, malformed email input, an incorrect password, and a
syntactically valid but unregistered email. Keep all four cases independently
executable and isolate generated synthetic account data; do not hardcode
credentials or change Registration functionality.

Inspect the live Login page using the available Playwright accessibility
snapshot/browser tools before recommending locators or recording validation
messages. Reuse the repository's `BasePage`, `LocatorFactory`, Registration
page/data conventions, fixtures, and reporting architecture. Mark any
unobserved error copy or post-login behavior **Not Verified** rather than
assuming it. Keep execution scoped to Chrome and Firefox and wait for approval of the
resulting plan before test generation.
