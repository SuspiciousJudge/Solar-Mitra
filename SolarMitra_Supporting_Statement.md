# SolarMitra
## Technical and Impact Supporting Statement

**Project:** SolarMitra - Your Solar Friend  
**Theme:** Sustainable Cities and Rural Energy Transition  
**Solution category:** Clean Energy - Last-mile access  
**Prototype type:** Tested software prototype and simulation; no physical hardware prototype or field trial claimed

---

## 1. Which gap does the solution target?

SolarMitra targets **last-mile access** to clean-energy generation, specifically residential rooftop solar adoption in rural and semi-urban communities.

The photovoltaic technology already exists, but many households cannot access it because the adoption process is fragmented. A family must understand its electricity consumption, estimate system size, identify subsidies, arrange financing, find a trusted installer, submit documents and track approvals across several organisations.

Existing approaches usually solve only one part of this journey. A calculator may estimate system size, a lender may offer finance, a government portal may process a subsidy, and an installer may sell a system. These services are rarely connected. They may also be English-first, difficult to use on a phone, or unclear about the difference between the system cost, subsidy, household contribution and loan repayment.

SolarMitra combines these steps into one multilingual, mobile-first workflow. It accepts household electricity details, recommends a system size, explains estimated subsidy, compares upfront payment with financing, lists verified installers, submits an application and provides privacy-safe status tracking. An operator console manages verification, assignments, financing, subsidy movements and installer onboarding.

The constraint is primarily behavioural and practical rather than a lack of sunlight or panels. The solution works against **upfront cost, information overload, paperwork, trust, language barriers and limited digital literacy**. Its purpose is to reduce the number of decisions and disconnected processes a household must navigate before a rooftop system can be adopted.

---

## 2. Technical principle, build, testing and measured performance

SolarMitra is a software decision-support and workflow platform. It uses household electricity consumption and bill information to estimate an appropriate rooftop-solar system size. The demonstration sizing rule is:

`recommended kW = round(monthly consumption / 120)`

The platform then calculates estimated generation, system cost, central and state subsidy, net contribution, financing EMI, estimated savings and CO2 reduction. The server recomputes the important figures before storing an application, so values supplied by the client cannot be used to manipulate the application record.

The prototype includes:

- A multilingual consumer journey
- Solar sizing, savings and emissions calculations
- Simulated bill-OCR input
- Subsidy and scheme catalogue
- Upfront-payment and loan comparison
- Verified-installer selection
- Application submission and status tracking
- Operator dashboards for applications, finance, vendors and climate impact
- Partner/installer onboarding with document and checklist workflows

The software was tested with automated unit, integration and API tests using deterministic demo data. TypeScript typechecking and production builds were also completed successfully. The test suite covers solar calculations, application validation, role permissions, status transitions, analytics, duplicate detection, ageing and exports.

This project has **not** been tested as a physical solar, storage or power-conversion prototype. Therefore, panel efficiency, battery energy density, round-trip efficiency and measured capacity factor are not claimed. The software uses a declared planning assumption of 120 kWh per installed kW per month. This equals 1,440 kWh/kW/year and an implied capacity factor of 16.4% (1,440 / 8,760). These are simulation assumptions, not field measurements.

---

## 3. Novelty and prior art

The new part of SolarMitra is the integration of several normally separate processes into one auditable workflow:

- Household solar sizing and savings estimation
- Subsidy and eligibility explanation
- Upfront-payment versus financing comparison
- Verified installer selection
- Application submission and tracking
- Role-based operator review
- Financing, repayment and subsidy transaction tracking
- Installer/provider onboarding and verification

SolarMitra also introduces server-side recomputation of system size, cost, subsidy, EMI and emissions estimates. This keeps the consumer interface, operator dashboard and stored application record consistent and reduces the risk of manipulated figures.

Existing components and published concepts include React, TypeScript, Express, MongoDB/Mongoose support, JWT authentication, bcrypt, Zod validation, standard reducing-balance EMI mathematics, rooftop-solar sizing logic, net-metering concepts, government subsidy concepts and installer verification workflows.

The closest prior art includes government rooftop-solar subsidy portals, solar marketplaces, installer quotation platforms, rooftop-solar calculators, bank loan-origination systems and DISCOM net-metering processes.

SolarMitra differs because it connects these functions into one household journey and one operator control system. It is designed for multilingual, mobile-first use and supports the operational steps after a household expresses interest: verification, assignment, financing, subsidy tracking, installer management and application status. It does **not** claim a new photovoltaic cell, inverter, battery chemistry or grid-control algorithm.

---

## 4. Estimated annual energy and GHG avoided per deployed unit

For this estimate, one deployed unit means one typical **3 kW residential rooftop-solar system** enabled through SolarMitra.

### Assumptions

- System size: 3 kW
- Average generation: 120 kWh per installed kW per month
- Operating period: 12 months
- Grid emission factor: 0.7 kg CO2 per kWh
- Generated solar electricity displaces grid electricity
- No degradation, curtailment or export loss is included

### Calculation

Annual clean electricity:

`3 kW x 120 kWh/kW/month x 12 months = 4,320 kWh/year`

Avoided emissions:

`4,320 kWh/year x 0.7 kg CO2/kWh = 3,024 kg CO2/year`

### Estimate per deployed unit

- **Energy delivered:** 4,320 kWh/year per 3 kW unit
- **GHG avoided:** 3,024 kg CO2/year, or **3.024 tonnes CO2/year**

Normalised per installed kW, the estimate is 1,440 kWh/kW/year and 1.008 tonnes CO2/kW/year.

The 120 kWh/kW/month generation assumption and 0.7 kg CO2/kWh grid factor are taken from SolarMitra's demo policy configuration in `server/src/config/policyConfig.ts`. They are explicitly labelled as illustrative simulation assumptions, not verified field measurements or universal official factors. Actual results will vary with location, orientation, shading, weather, equipment, self-consumption, export rules and grid mix.

---

## 5. What must change for ten locations?

The core software can be extended to ten locations, but the data, policy and operational layers must be localised.

Each location would require:

- Local electricity tariffs and bill formats
- DISCOM names, rules and application processes
- State or regional subsidy schemes
- Local-language support
- District and service-area data
- A verified installer network
- Local financing and documentation requirements
- Location-specific generation assumptions
- A locally appropriate grid-emission factor where available
- Local privacy, consent and data-retention requirements

The largest practical barrier is building a reliable network of verified installers and aligning SolarMitra with each DISCOM's process. The largest technical barrier is maintaining accurate, versioned policy data while ensuring that the consumer calculation, server calculation and operator reporting remain consistent.

SolarMitra already separates policy configuration, regional data, vendor data and application workflows, which supports localisation. However, scaling cannot be done by copying the demo assumptions unchanged. Each location would require field validation, partnerships with DISCOMs and installers, user testing in local languages, and operational support.

The ten-location rollout should therefore begin with a controlled pilot: validate generation assumptions and workflows in each region, onboard local installers, confirm subsidy and DISCOM rules, measure application completion and conversion rates, and then update the configuration before wider deployment.

---

## Evidence and sources

The following evidence can accompany this statement:

1. SolarMitra consumer-flow screenshots showing system sizing, subsidy, financing and installer selection.
2. Operator-dashboard screenshots showing application review, finance, vendor and climate-impact workflows.
3. Architecture diagram showing the React/Vite client, Express API, calculation services and data store.
4. Automated test output for server and client tests.
5. TypeScript typecheck and production-build output.
6. The demo policy configuration containing the 120 kWh/kW/month generation assumption and 0.7 kg CO2/kWh grid factor.

All figures, subsidy values, vendor records and emissions estimates in the demonstration are simulated. No physical hardware performance, field-trial result or official subsidy eligibility is claimed by this document.
