describe("Filter", () => {
  beforeEach(() => {
    cy.visit("https://www.greggs.com/menu");
    cy.get("#onetrust-accept-btn-handler").click();
    cy.get('[aria-label="Cookie banner"]').should("not.be.visible");
  });

  context("Viewport: 1280x720", () => {
    beforeEach(() => {
      cy.viewport(1280, 720);
    });

    describe("Filter using category pills", () => {
      it.only("Menu items are filtered by category when a category pill is selected", () => {
        cy.fixture("translations-en.json").then(($tr) => {
          Object.values($tr.categories.options)
            .filter(($category) => $category.label !== "All")
            .forEach(($category) => {
              cy.get('[data-component="PillFilters"]')
                .contains($category.label)
                .click();
              cy.get("section h2").each(($h2) => {
                if ($h2.text().trim() === $category.label) {
                  expect($h2).to.be.visible;
                } else {
                  expect($h2).not.to.exist;
                }
              });
              cy.get("a h3").each(($h3) => {
                if ($category.items.includes($h3.text().trim())) {
                  expect($h3).to.be.visible;
                } else {
                  expect($h3).not.to.exist;
                }
              });
            });
        });
      });
    });

    describe("Filter using Navigation menu items", () => {
      it("Menu items are filtered by category when a navigation menu item is selected", () => {
        cy.fixture("translations-en.json").then(($tr) => {
          Object.values($tr.categories.options)
            .filter(($category) => $category.label !== "All")
            .forEach(($category) => {
              cy.contains("button", $tr.navigation.menuAllergens)
                .scrollIntoView()
                .should("be.visible")
                .click();
              cy.get("li a").contains($category.label).click();
              cy.get("section h2")
                .should("have.length", 1)
                .and("contain.text", $category.label)
                .and("be.visible");
              cy.get("section a h3")
                .should("have.length", $category.items.length)
                .and("be.visible");
            });
        });
      });

      it("All menu items are displayed when 'View all products' navigation menu item is selected", () => {
        cy.fixture("translations-en.json").then(($tr) => {
          cy.visit("https://www.greggs.com/menu?category=breakfast");
          cy.get("section h2")
            .should("have.length", 1)
            .and("contain.text", $tr.categories.options.breakfast.label)
            .and("be.visible");
          cy.get("section a h3")
            .should(
              "have.length",
              $tr.categories.options.breakfast.items.length
            )
            .and("be.visible");

          cy.contains("button", $tr.navigation.menuAllergens)
            .scrollIntoView()
            .should("be.visible")
            .click();
          cy.get("li a").contains($tr.navigation.viewAll).click();

          cy.get("section h2").should(
            "have.length",
            Object.values($tr.categories.options).length - 1
          );
          const $allItemsLength = Object.values($tr.categories.options)
            .filter(($category) => $category.label !== "All")
            .reduce((acc, curr) => acc + curr.items.length, 0);
          cy.get("section a h3").should("have.length", $allItemsLength);
        });
      });
    });

    describe("Filter Modal", () => {
      it("Asserts filter and category options are visible when Filters modal is opened", () => {
        cy.fixture("translations-en.json").then(($tr) => {
          cy.get('[data-test="filterButton"]').click();
          cy.get("h3").contains($tr.filter.modal.title).should("be.visible");
          cy.get("h3").contains($tr.filter.calories).should("be.visible");
          cy.get("h3")
            .contains($tr.filter.allergens.title)
            .should("be.visible");
          cy.get("div")
            .contains($tr.filter.allergens.allergensDescription)
            .should("be.visible");
          cy.get("div")
            .contains($tr.filter.allergens.allergensInfo)
            .should("be.visible");
          Object.values($tr.filter.allergens.options).forEach(($allergen) => {
            const $span = cy.get("span");
            $span.contains($allergen).scrollIntoView().should("be.visible");
            const $input = $span.siblings("div").find("input");
            $input.should("have.attr", "type", "checkbox");
            $input.should("have.attr", "name", $allergen.replace(/No\s+/g, ""));
            $input.should("have.attr", "id", $allergen.replace(/No\s+/g, ""));
          });
          cy.get("h3").contains($tr.categories.title).should("be.visible");
          Object.values($tr.categories.options)
            .filter(($category) => $category.label !== "All")
            .forEach(($category) => {
              const $span = cy.get("span");
              $span
                .contains(`${$category.label} (${$category.items.length})`)
                .scrollIntoView()
                .should("be.visible");
              const $input = $span.siblings("div").find("input");
              $input.should("have.attr", "type", "checkbox");
            });

          cy.get('button[data-test="modalCancel"]')
            .should("be.visible")
            .invoke("text")
            .then(($text) => {
              expect($text.trim()).to.eq($tr.filter.modal.back);
            });
          cy.get('button[data-test="modalClear"]')
            .should("be.visible")
            .and("have.class", "disabled")
            .invoke("text")
            .then(($text) => {
              expect($text.trim()).to.eq($tr.filter.modal.clearAll);
            });
          cy.get('button[data-test="modalApply"]')
            .should("be.visible")
            .and("have.class", "disabled")
            .invoke("text")
            .then(($text) => {
              expect($text.trim()).to.eq($tr.filter.modal.applyFilters);
            });
        });
      });

      describe("Close Filters modal", () => {
        it("Filters modal can be closed by clicking X button", () => {
          cy.get('[data-test="filterButton"]').click();
          cy.get('form[method="dialog"]').as("modal").should("be.visible");
          cy.get("@modal").within(() => {
            cy.get("button:has(svg)").click();
          });
          cy.get("@modal").should("not.exist");
        });

        it("Filters modal can be closed by clicking Back button", () => {
          cy.get('[data-test="filterButton"]').click();
          cy.get('form[method="dialog"]').as("modal").should("be.visible");
          cy.get('button[data-test="modalCancel"]').click();
          cy.get('button[data-test="modalCancel"]').should("not.exist");
          cy.get("@modal").should("not.exist");
        });

        it("Filters modal can be closed by clicking outside the modal", () => {
          cy.get('[data-test="filterButton"]').click();
          cy.get('form[method="dialog"]').as("modal").should("be.visible");
          cy.get("body").click("topLeft");
          cy.get('button[data-test="modalCancel"]').should("not.exist");
          cy.get("@modal").should("not.exist");
        });

        it("Filters modal can be closed by pressing Escape key", () => {
          cy.get('[data-test="filterButton"]').click();
          cy.get('form[method="dialog"]').as("modal").should("be.visible");
          cy.get("body").type("{esc}");
          cy.get('button[data-test="modalCancel"]').should("not.exist");
          cy.get("@modal").should("not.exist");
        });
      });

      describe("Filters modal options", () => {
        describe("Set options and apply filter(s)", () => {
          it("Single allergen option filters menu items when applied", () => {
            cy.fixture("translations-en.json").then(($tr) => {
              const $allCategoriesLength =
                Object.values($tr.categories.options).length - 1;
              const $allItemsLength = Object.values($tr.categories.options)
                .filter(($category) => $category.label !== "All")
                .reduce((acc, curr) => acc + curr.items.length, 0);
              cy.get("section h2").should("have.length", $allCategoriesLength);
              cy.get("section a h3").should("have.length", $allItemsLength);
              cy.get('[data-test="filterButton"]').click();
              cy.get('form[method="dialog"]').as("modal").should("be.visible");

              cy.get('button[data-test="modalApply"]')
                .as("applyButton")
                .should("be.visible")
                .and("have.class", "disabled")
                .invoke("text")
                .then(($text) => {
                  expect($text.trim()).to.eq($tr.filter.modal.applyFilters);
                });

              const $checkboxId = $tr.filter.allergens.options.noSoya.replace(
                /No\s+/g,
                ""
              );
              cy.get(`input[id="${$checkboxId}"]`).check().should("be.checked");
              cy.get("@applyButton")
                .should("not.have.class", "disabled")
                .click();

              cy.get('[data-test="filterButton"]')
                .find("span > span")
                .should("contain.text", "1")
                .and("be.visible");
              cy.get('[data-test="filterPills"]')
                .should("contain.text", $tr.filter.allergens.options.noSoya)
                .and("be.visible");
              cy.get(`[data-test-pill="${$checkboxId}"] > span`).should(
                "contain.text",
                $tr.search.filterPillRemove
              );
              cy.get("section a h3").should(
                "have.length.lessThan",
                $allItemsLength
              );
            });
          });

          it("Multiple allergen option filters menu items when applied", () => {
            cy.fixture("translations-en.json").then(($tr) => {
              const $allCategoriesLength =
                Object.values($tr.categories.options).length - 1;
              const $allItemsLength = Object.values($tr.categories.options)
                .filter(($category) => $category.label !== "All")
                .reduce((acc, curr) => acc + curr.items.length, 0);
              cy.get("section h2").should("have.length", $allCategoriesLength);
              cy.get("section a h3").should("have.length", $allItemsLength);
              cy.get('[data-test="filterButton"]').click();
              cy.get('form[method="dialog"]').as("modal").should("be.visible");

              cy.get('button[data-test="modalApply"]')
                .as("applyButton")
                .should("be.visible")
                .and("have.class", "disabled")
                .invoke("text")
                .then(($text) => {
                  expect($text.trim()).to.eq($tr.filter.modal.applyFilters);
                });

              const $allergens = [
                $tr.filter.allergens.options.noSoya,
                $tr.filter.allergens.options.noWheat,
                $tr.filter.allergens.options.noSulphites,
              ];

              const $checkboxIdArray = $allergens.map(($allergen) =>
                $allergen.replace(/No\s+/g, "")
              );

              $checkboxIdArray.forEach(($id) => {
                cy.get(`input[id="${$id}"]`).check().should("be.checked");
              });

              cy.get("@applyButton")
                .should("not.have.class", "disabled")
                .click();

              cy.get('[data-test="filterButton"]')
                .find("span > span")
                .should("contain.text", "3")
                .and("be.visible");
              $allergens.forEach(($allergen, i) => {
                cy.get('[data-test="filterPills"]')
                  .should("contain.text", $allergen)
                  .and("be.visible");
                cy.get(
                  `[data-test-pill="${$checkboxIdArray[i]}"] > span`
                ).should("contain.text", $tr.search.filterPillRemove);
              });

              cy.get("section a h3").should(
                "have.length.lessThan",
                $allItemsLength
              );
            });
          });

          it("Single allergen option combined with single category filters menu items when applied", () => {
            cy.fixture("translations-en.json").then(($tr) => {
              const $allCategoriesLength =
                Object.values($tr.categories.options).length - 1;
              const $allItemsLength = Object.values($tr.categories.options)
                .filter(($category) => $category.label !== "All")
                .reduce((acc, curr) => acc + curr.items.length, 0);
              cy.get("section h2").should("have.length", $allCategoriesLength);
              cy.get("section a h3").should("have.length", $allItemsLength);
              cy.get('[data-test="filterButton"]').click();
              cy.get('form[method="dialog"]').as("modal").should("be.visible");

              cy.get('button[data-test="modalApply"]')
                .as("applyButton")
                .should("be.visible")
                .and("have.class", "disabled")
                .invoke("text")
                .then(($text) => {
                  expect($text.trim()).to.eq($tr.filter.modal.applyFilters);
                });

              const $checkboxId = $tr.filter.allergens.options.noSoya.replace(
                /No\s+/g,
                ""
              );
              cy.get(`input[id="${$checkboxId}"]`).check().should("be.checked");
              cy.get('input[id="1"]').check().should("be.checked");

              cy.get("@applyButton")
                .should("not.have.class", "disabled")
                .click();

              cy.get('[data-test="filterButton"]')
                .find("span > span")
                .should("contain.text", "1")
                .and("be.visible");
              cy.get('[data-test="filterPills"]')
                .should("contain.text", $tr.filter.allergens.options.noSoya)
                .and("be.visible");
              cy.get(`[data-test-pill="${$checkboxId}"] > span`).should(
                "contain.text",
                $tr.search.filterPillRemove
              );
              cy.get("section h2")
                .should("have.length", 1)
                .and("contain.text", $tr.categories.options.breakfast.label)
                .and("be.visible");
              cy.get("section a h3")
                .should(
                  "have.length.lessThan",
                  $tr.categories.options.breakfast.items.length
                )
                .and("be.visible");
            });
          });
        });

        describe("Clear filter options", () => {
          it('Clicking "Clear all" clears all filter options', () => {
            cy.fixture("translations-en.json").then(($tr) => {
              const $allCategoriesLength =
                Object.values($tr.categories.options).length - 1;
              const $allItemsLength = Object.values($tr.categories.options)
                .filter(($category) => $category.label !== "All")
                .reduce((acc, curr) => acc + curr.items.length, 0);
              cy.get("section h2").should("have.length", $allCategoriesLength);
              cy.get("section a h3").should("have.length", $allItemsLength);
              cy.get('[data-test="filterButton"]').click();
              cy.get('form[method="dialog"]').as("modal").should("be.visible");

              cy.get('button[data-test="modalApply"]')
                .as("applyButton")
                .should("be.visible")
                .and("have.class", "disabled");
              cy.get('button[data-test="modalClear"]')
                .as("clearButton")
                .should("be.visible")
                .and("have.class", "disabled");

              const $allergens = [
                $tr.filter.allergens.options.noSoya,
                $tr.filter.allergens.options.noWheat,
                $tr.filter.allergens.options.noSulphites,
              ];

              const $checkboxIdArray = $allergens.map(($allergen) =>
                $allergen.replace(/No\s+/g, "")
              );

              $checkboxIdArray.forEach(($id) => {
                cy.get(`input[id="${$id}"]`).check().should("be.checked");
              });
              cy.get('input[id="1"]').check().should("be.checked");
              cy.get('input[id="2"]').check().should("be.checked");

              cy.get("@applyButton").should("not.have.class", "disabled");
              cy.get("@clearButton")
                .should("not.have.class", "disabled")
                .click();

              $checkboxIdArray.forEach(($id) => {
                cy.get(`input[id="${$id}"]`).should("not.be.checked");
              });
              cy.get('input[id="1"]').should("not.be.checked");
              cy.get('input[id="2"]').should("not.be.checked");
              cy.get("@applyButton").should("have.class", "disabled");
              cy.get("@clearButton").should("have.class", "disabled");
            });
          });
        });
      });
    });
  });
});
