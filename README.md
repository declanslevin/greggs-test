# Greggs Menu testing task

## What was tested

The test suite includes three Cypress spec files:

* `landingPage.cy.js`

  * Assertions that expected page elements exist and are visible
  * Thought given to SEO and accessibility, like correct use of headings and alt tags for images, etc.
  * Navigation menu items exist and function as expected
  * Clicking on a menu item product navigates to the expected product page

* `search.cy.js`

  * Searching for items without filters, multiple scenarios
  * Searching with filters enabled, multiple scenarios
  * Clearing search results
  * Search bar edge cases

* `filter.cy.js`

  * Filtering with category pills
  * Filtering using Navigation menu categories
  * Filter Modal
    * Asserting expected elements are present
    * Closing the Filter modal
    * Interacting with modal options and applying filters, asserting results update accordingly
    * Clearing filter options

Other areas I would expand test coverage in, given more time:

* Testing in more viewport contexts (e.g. narrower screens)
* Interaction with Filter modal Calories range slider
* More emphasis on navigation links
* More test cases combinging Filter and Search combinations
* Navigating the Menu page(s) using the keyboard

## My approach

I chose to use Cypress as the testing framework as it is widely used, quick to implement/write tests for, and provides good debugging feedback.

The Landing Page tests are focused towards asserting overall page fidelity and the presence of expected elements in a vanilla state (without filtering or search), and then Filter and Search focus on these features (and the affect they have on the menu page) with some overlap and interaction between the two.

Any text used/targetted in the tests was extracted into a fixture file for reference and iteration within the test runs, allowing for quick iteration over menu items and a reference for whether filtering was behaving appropriately. This also simulates working with a UI Copy config file, which is a common workflow, especially when used in conjunction with translations. This workflow helps to improve test robustness and future-proofing, as any changes to the UI Copy will automatically be reflected in the tests.

## Running the tests

To run all the tests headlessly, execute `npm run cy:run` from the root of the repo.

To run tests individually through the Cypress UI, execute `npm run cy:open`.

## Test Report

Reporting has been included through the use of mochawesome.

An example `mochawesome.html` test report has been generated and included in `/mochawesome-report`.

Test reports can be generated with `npm run report`.

## Anything else

During the testing process I noticed that there is no option in the Filters for vegetarian/vegan options. This seems like it is something that should be included along with the other filter options.

### Bug

Upon running the full suite of tests, there will be a failing test. This was included because it highlights a minor bug around the search behaviour. When entering a very long string, the `filterPills` element continiues to grow until it is no longer fully on screen, obscuring the 'x' icon to clear it. It can be cleared by removing the text from the search input bar.
I would expect the pill to have a maxWidth and for the text within to be truncated when the string is over a certain length.
