#!/bin/bash
set -e  # exit on first error

rm mochawesome.json

npx cypress run \
  --reporter mochawesome \
  --reporter-options overwrite=false,html=false,json=true

npx mochawesome-merge cypress/results/*.json > mochawesome.json

npx marge mochawesome.json