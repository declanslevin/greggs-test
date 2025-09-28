describe("Menu landing page", () => {
  beforeEach(() => {
    cy.visit("https://www.greggs.com/menu");
    cy.get("#onetrust-accept-btn-handler").click();
    cy.get('[aria-label="Cookie banner"]').should("not.be.visible");
  });

  context("Viewport: 1280x720", () => {
    beforeEach(() => {
      cy.viewport(1280, 720);
    });

    describe("Assert expected menu page elements exist", () => {
      it.only("Assert h1 is visible and contains correct text", () => {
        cy.fixture("translations-en.json").then(($text) => {
          cy.scrollTo("top");
          cy.get("h1")
            .should("be.visible")
            .within(() => {
              cy.get(".hollow-white")
                .contains($text.hero.ourMenu)
                .should("be.visible");
              cy.get(".yellow-with-shadow")
                .contains($text.hero.findYummy)
                .should("be.visible");
            });
        });
      });

      it("Assert that search bar is visible and contains expected elements", () => {
        cy.fixture("translations-en.json").then(($text) => {
          cy.get("#searchbar")
            .should("be.visible")
            .within(() => {
              cy.get('input[type="search"]').should("be.visible");
              cy.get("label")
                .should("be.visible")
                .and("have.text", $text.search.label);
              cy.get("svg path").should("have.attr", "d").and("not.be.empty");
            });
        });
      });

      it("Assert Filter categories are visible and contain expected elements", () => {
        cy.fixture("translations-en.json").then(($text) => {
          cy.get('[data-component="ItemsFilter"]')
            .should("be.visible")
            .within(() => {
              cy.get('[data-test="filterButton"]')
                .should("be.visible")
                .within(() => {
                  cy.get("svg path")
                    .should("have.length", 6)
                    .each(($path) => {
                      cy.wrap($path)
                        .should("have.attr", "d")
                        .and("not.be.empty");
                    });
                  cy.contains("span", $text.filter.results).should(
                    "not.be.visible"
                  );
                });
            });

          cy.get('[data-component="PillFilters"]')
            .should("be.visible")
            .within(() => {
              cy.fixture("translations-en.json").then(($tr) => {
                const $filterLabels = Object.values($tr.categories.options).map(
                  ($category) => $category.label
                );

                cy.get('button[type="button"]')
                  .should("have.length", 7)
                  .each(($button, i) => {
                    cy.wrap($button)
                      .should("not.be.empty")
                      .and("have.class", "PillFilters__button")
                      .and("have.text", $filterLabels[i]);
                  });
              });
            });
        });
      });

      it("Assert all unfiltered product items are present and contain links and images with alt labels", () => {
        cy.fixture("translations-en.json").then(($tr) => {
          Object.values($tr.categories.options)
            .filter(($category) => $category.label !== "All")
            .forEach(($category) => {
              cy.get("h2").contains($category.label).should("be.visible");
              $category.items.forEach(($item) => {
                const $itemSlug = $item
                  .toLowerCase()
                  .replace(/[&(),]/g, "")
                  .replace("é", "e")
                  .replace(/\s+/g, "-");
                const $link = cy.get(`a[href*="/menu/product/${$itemSlug}-"]`);
                $link.should("be.visible").within(() => {
                  cy.get("picture")
                    .should("be.visible")
                    .find("img")
                    .invoke("attr", "alt")
                    .then(($altText) => {
                      expect($altText.trim()).to.eq($item);
                    });
                  cy.get("h3").contains($item).should("be.visible");
                });
              });
            });
        });
      });
    });

    describe("Menu navigation elements", () => {
      it("Assert navigation menu button is visible and contains expected elements", () => {
        cy.fixture("translations-en.json").then(($tr) => {
          cy.contains("button", $tr.navigation.menuAllergens)
            .scrollIntoView()
            .should("be.visible")
            .click();
          Object.values($tr.categories.options)
            .filter(($category) => $category.label !== "All")
            .forEach(($category) => {
              const $categorySlug = $category.label
                .toLowerCase()
                .replace(/(\s&\s)/g, "-")
                .replace(/\s+/g, "-");
              const $link = cy.get(
                `a[href*="/menu?category=${$categorySlug}"]`
              );
              $link.should("be.visible").within(() => {
                cy.get("picture")
                  .should("be.visible")
                  .find("img")
                  .invoke("attr", "alt")
                  .then(($altText) => {
                    expect($altText.trim()).to.eq($category.alt);
                  });
                cy.get("span").contains($category.label).should("be.visible");
              });
            });
          cy.get("li a").contains($tr.navigation.viewAll).should("be.visible");
          cy.get("li a")
            .contains($tr.navigation.allergensNutrition)
            .should("be.visible");
        });
      });
      it("Click on Allergens and Nutrition link in navigation menu and assert correct page is loaded", () => {
        cy.fixture("translations-en.json").then(($tr) => {
          cy.contains("button", $tr.navigation.menuAllergens)
            .scrollIntoView()
            .should("be.visible")
            .click();
          cy.get("li a")
            .contains($tr.navigation.allergensNutrition)
            .should("be.visible")
            .click();
          cy.url().should("include", "/nutrition");
        });
      });
    });

    describe("Menu item product navigation", () => {
      it("Clicking on a product navigates to the relevant menu item product page", () => {
        cy.fixture("translations-en.json").then(($tr) => {
          const $itemSlug = $tr.categories.options.savouriesBakes.items[0]
            .toLowerCase()
            .replace(/[&(),]/g, "")
            .replace("é", "e")
            .replace(/\s+/g, "-");
          cy.get(`a[href*="/menu/product/${$itemSlug}-"]`).click();
          cy.url().should("include", $itemSlug);
        });
      });
    });
  });
});
