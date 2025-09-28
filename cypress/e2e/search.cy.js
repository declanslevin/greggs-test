describe("Search", () => {
  beforeEach(() => {
    cy.visit("https://www.greggs.com/menu");
    cy.get("#onetrust-accept-btn-handler").click();
    cy.get('[aria-label="Cookie banner"]').should("not.be.visible");
  });

  describe("Search without filters", () => {
    it.only("Search for an item with exact item name and verify results", () => {
      const $searchTerm = "Steak Bake";
      cy.fixture("translations-en.json").then(($tr) => {
        cy.get("#article-search").should("be.visible").type($searchTerm);

        cy.get('[data-test="filterButton"]')
          .find("span > span")
          .should("contain.text", "1")
          .and("be.visible");
        cy.get('[data-test="filterPills"]')
          .should(
            "contain.text",
            `${$tr.search.filterPillSearch} ${$searchTerm}`
          )
          .and("be.visible");
        cy.get('[data-test-pill="search"] > span').should(
          "contain.text",
          $tr.search.filterPillRemove
        );

        cy.get("section h2")
          .should("have.length", 1)
          .and("contain.text", $tr.categories.options.savouriesBakes.label)
          .and("be.visible");
        cy.get("section a h3")
          .should("have.length", 1)
          .and("be.visible")
          .and("contain.text", $searchTerm);
      });
    });

    it("Search for an item with partial item name and verify results", () => {
      const $searchTerm = "Steak";
      cy.fixture("translations-en.json").then(($tr) => {
        cy.get("#article-search").should("be.visible").type($searchTerm);

        cy.get("section h2")
          .should("have.length", 1)
          .and("contain.text", $tr.categories.options.savouriesBakes.label)
          .and("be.visible");
        cy.get("section a h3")
          .should("have.length", 2)
          .and("be.visible")
          .each(($h3) => {
            expect($h3.text()).to.include($searchTerm);
          });
      });
    });

    it("Search with term that returns items across multiple categories and verify results", () => {
      const $searchTerm = "Sausage Roll";
      cy.fixture("translations-en.json").then(($tr) => {
        cy.get("#article-search").should("be.visible").type($searchTerm);

        cy.get('[data-test="filterButton"]')
          .find("span > span")
          .should("contain.text", "1")
          .and("be.visible");
        cy.get('[data-test="filterPills"]')
          .should(
            "contain.text",
            `${$tr.search.filterPillSearch} ${$searchTerm}`
          )
          .and("be.visible");
        cy.get('[data-test-pill="search"] > span').should(
          "contain.text",
          $tr.search.filterPillRemove
        );

        cy.get("section h2").should("have.length.greaterThan", 1);
        cy.get("section a h3")
          .should("have.length.greaterThan", 1)
          .each(($h3) => {
            const $splitH3 = $h3.text().split(" ");
            const $splitSearch = $searchTerm.split(" ");
            const $isMatch = $splitSearch.every((term) =>
              $splitH3.includes(term)
            );
            expect($isMatch).to.be.true;
          });
      });
    });

    it("Search for non-existent item and verify results", () => {
      const $searchTerm = "Zinger Burger";
      cy.fixture("translations-en.json").then(($tr) => {
        cy.get("#article-search").should("be.visible").type($searchTerm);

        cy.get("section h2")
          .should("have.length", 1)
          .and("contain.text", $tr.search.noResultsMessage)
          .and("be.visible");
        cy.get("section a h3").should("have.length", 0);
      });
    });
  });

  describe("Search with filter enabled", () => {
    it("Search for an item and verify results when a category pill is selected and item belongs to category", () => {
      const $searchTerm = "Steak Bake";
      cy.fixture("translations-en.json").then(($tr) => {
        const $filterCategory = $tr.categories.options.savouriesBakes.label;
        cy.get('[data-component="PillFilters"]')
          .contains($filterCategory)
          .click();
        cy.get("#article-search").should("be.visible").type($searchTerm);

        cy.get("section h2")
          .should("have.length", 1)
          .and("contain.text", $filterCategory)
          .and("be.visible");
        cy.get("section a h3")
          .should("have.length", 1)
          .and("be.visible")
          .and("contain.text", $searchTerm);
      });
    });

    it("Search for an item and verify results when a category pill is selected and item does not belong to category", () => {
      const $searchTerm = "Steak Bake";
      cy.fixture("translations-en.json").then(($tr) => {
        const $filterCategory = $tr.categories.options.drinksSnacks.label;
        cy.get('[data-component="PillFilters"]')
          .contains($filterCategory)
          .click();
        cy.get("#article-search").should("be.visible").type($searchTerm);

        cy.get("section h2")
          .should("have.length", 1)
          .and("contain.text", $tr.search.noResultsMessage)
          .and("be.visible");
        cy.get("section a h3").should("have.length", 0);
      });
    });

    it("Search for an item and verify results when changing category pills", () => {
      const $searchTerm = "Steak Bake";
      cy.fixture("translations-en.json").then(($tr) => {
        const $filterCategory = $tr.categories.options.savouriesBakes.label;
        cy.get("#article-search").should("be.visible").type($searchTerm);

        cy.get("section h2")
          .should("have.length", 1)
          .and("contain.text", $filterCategory)
          .and("be.visible");
        cy.get("section a h3")
          .should("have.length", 1)
          .and("be.visible")
          .and("contain.text", $searchTerm);

        Object.values($tr.categories.options)
          .filter(($category) => $category.label !== "All")
          .forEach(($category) => {
            cy.get('[data-component="PillFilters"]')
              .contains($category.label)
              .click();

            if ($category.label === $filterCategory) {
              cy.get("section h2")
                .should("have.length", 1)
                .and(
                  "contain.text",
                  $tr.categories.options.savouriesBakes.label
                )
                .and("be.visible");
              cy.get("section a h3")
                .should("have.length", 1)
                .and("be.visible")
                .and("contain.text", $searchTerm);
            } else {
              cy.get("section h2")
                .should("have.length", 1)
                .and("contain.text", $tr.search.noResultsMessage)
                .and("be.visible");
              cy.get("section a h3").should("have.length", 0);
            }
          });
      });
    });
  });

  describe("Clear search results", () => {
    it("Search input can be cleared by clicking the 'X' button", () => {
      const $searchTerm = "Steak Bake";
      cy.fixture("translations-en.json").then(($tr) => {
        cy.get("#article-search").should("be.visible").type($searchTerm);

        cy.get('[data-test="filterButton"]')
          .find("span > span")
          .should("contain.text", "1");
        cy.get('[data-test="filterPills"]')
          .should(
            "contain.text",
            `${$tr.search.filterPillSearch} ${$searchTerm}`
          )
          .and("be.visible");
        cy.get('[data-test-pill="search"] > span').should(
          "contain.text",
          $tr.search.filterPillRemove
        );

        cy.get("section h2")
          .should("have.length", 1)
          .and("contain.text", $tr.categories.options.savouriesBakes.label)
          .and("be.visible");
        cy.get("section a h3")
          .should("have.length", 1)
          .and("be.visible")
          .and("contain.text", $searchTerm);

        cy.get('[data-test-pill="search"]').click();

        cy.get('[data-test="filterButton"]')
          .find("span > span")
          .should("not.exist");
        cy.get('[data-test="filterPills"]').should("not.exist");

        cy.get("section h2").should("have.length.greaterThan", 1);
        cy.get("section a h3").should("have.length.greaterThan", 1);
      });
    });

    it("Search input can be cleared by clearing the search input field", () => {
      const $searchTerm = "Steak Bake";
      cy.fixture("translations-en.json").then(($tr) => {
        cy.get("#article-search")
          .as("search")
          .should("be.visible")
          .type($searchTerm);

        cy.get('[data-test="filterButton"]')
          .find("span > span")
          .should("contain.text", "1");
        cy.get('[data-test="filterPills"]')
          .should(
            "contain.text",
            `${$tr.search.filterPillSearch} ${$searchTerm}`
          )
          .and("be.visible");
        cy.get('[data-test-pill="search"] > span').should(
          "contain.text",
          $tr.search.filterPillRemove
        );

        cy.get("section h2")
          .should("have.length", 1)
          .and("contain.text", $tr.categories.options.savouriesBakes.label)
          .and("be.visible");
        cy.get("section a h3")
          .should("have.length", 1)
          .and("be.visible")
          .and("contain.text", $searchTerm);

        cy.get("@search").clear();

        cy.get('[data-test="filterButton"]')
          .find("span > span")
          .should("not.exist");
        cy.get('[data-test="filterPills"]').should("not.exist");

        cy.get("section h2").should("have.length.greaterThan", 1);
        cy.get("section a h3").should("have.length.greaterThan", 1);
      });
    });
  });

  describe("Edge case search inputs", () => {
    const edgeCases = [
      "%%%%%%",
      "áéíóú ü ñ 漢字",
      // This test case will fail, I would consider this a bug - the search text should be truncated over a certain length
      "x".repeat(300),
      "<script>alert(1)</script>",
      "Steak🍖Bake",
    ];

    edgeCases.forEach((term) => {
      it(`Search with edge case input: "${term}"`, () => {
        cy.fixture("translations-en.json").then(($tr) => {
          cy.get("#article-search").should("be.visible").type(term);

          cy.get('[data-test="filterPills"]')
            .should("be.visible")
            .invoke("text")
            .then((text) => {
              expect(text).to.include($tr.search.filterPillSearch);
            });

          cy.get('[data-test-pill="search"] > span').should(
            "contain.text",
            $tr.search.filterPillRemove
          );

          cy.get("section h2")
            .should("have.length", 1)
            .and("contain.text", $tr.search.noResultsMessage)
            .and("be.visible");
          cy.get("section a h3").should("have.length", 0);
        });
      });
    });
  });
});
