# TakeHealth Care Navigator

TAKEHEALTH — COMPLETE HEALTHCARE NAVIGATION PLATFORM



Build a premium, modern, responsive healthcare application called TakeHealth.



TakeHealth is an AI-assisted healthcare navigation and facility-matching platform designed initially for Nigeria. It helps users find the most appropriate healthcare facility for their specific health concerns, rather than simply connecting them to a random doctor or listing the nearest hospital.



The platform connects patients to healthcare facilities based on clinical needs, available specialties, diagnostic services, equipment, location, affordability, and verified service availability.



Core brand promise: Find the right care, not just the nearest hospital.



Build a functional, interactive frontend with realistic demonstration data, reusable components, responsive layouts, and an architecture that can later connect to a real backend.



Do not build only a static landing page. Create a complete, connected patient-facing application.



---



1. BRAND IDENTITY AND VISUAL DIRECTION



The product name is TakeHealth.



All user-facing branding must say TakeHealth. Do not use ShieldNetCore as the app name, and do not use another healthcare brand.



Create a distinctive, memorable healthcare identity that communicates trust, intelligence, accessibility, and modern care.



Visual style



- Premium, minimal, modern healthcare design.

- Clean white backgrounds with soft neutral surfaces.

- Deep teal or medical green as the primary accent.

- Dark navy typography.

- Subtle gradients only where appropriate.

- Rounded cards, refined shadows, and generous whitespace.

- Professional healthcare illustrations and authentic-looking facility imagery.

- Accessible text sizes, strong contrast, and large touch targets.

- Smooth, restrained animations.

- Mobile-first design optimized for Android and iOS, with responsive desktop support.



Create a simple, recognizable TakeHealth logo. Explore a custom symbol combining a medical cross, a connected pathway, or a location marker with a subtle health motif.



The logo must remain legible at small sizes and work on light and dark backgrounds.



Use a consistent design system for typography, colors, spacing, icons, buttons, inputs, cards, modals, and navigation.



---



2. ONBOARDING EXPERIENCE WITH LOGO REVEAL



The first experience must feel polished and memorable.



Create a multi-screen onboarding sequence that introduces TakeHealth before the user enters the application.



Screen 1: Animated logo reveal



Create a full-screen launch experience.



Show the TakeHealth logo appearing through a smooth, elegant animation. The icon should appear first, followed by the brand name.



Display the greeting:



"Hello, TakeHealth"



Follow with the tagline:



"Your health journey starts with finding the right care."



Use a soft background, refined motion, and a premium healthcare aesthetic. Keep the animation short and purposeful.



After the animation, transition smoothly to the onboarding slides.



The animation must not trap the user on a loading screen. Provide a skip mechanism where appropriate and respect reduced-motion accessibility preferences.



Screen 2: Find the right care



Headline: "Not just the nearest hospital. The right one."



Explain that TakeHealth helps users find facilities with relevant specialties, services, and diagnostic capabilities.



Use an illustration of a patient navigating to an appropriate healthcare facility.



Screen 3: Understand your health



Headline: "Your health information, in one place."



Introduce symptom assessment, personal health records, home measurements, body composition tracking, and preparation for medical visits.



Screen 4: Arrive prepared



Headline: "Know where to go. Know what to bring."



Explain how users can prepare a health summary and share relevant information with their selected facility, with their consent.



Screen 5: Get started



Headline: "Let's find the right care for you."



Provide:



- Create Account.

- Sign In.

- Continue as Guest, if supported by the chosen security model.



Ask permission for location only when it becomes relevant, such as during facility discovery. Explain why it is needed.



Do not request every device permission during onboarding.



Persist onboarding completion so returning users are not forced to repeat the slides.



---



3. AUTHENTICATION AND ACCOUNT CREATION



Build attractive, functional screens for:



- Sign up.

- Sign in.

- Password recovery.

- Email or phone verification UI.

- Terms and privacy consent.

- Session and account settings.



Support a mobile-friendly form layout and clear validation messages.



Prepare the interface for secure authentication through a backend or Supabase Auth if that is the selected backend.



Never store passwords in frontend code or expose private API keys.



Do not simulate successful authentication as though a real account was created. If authentication is not configured, clearly separate the demonstration mode from real authentication.



---



4. CLIENT PROFILE PAGE



Create a comprehensive Client Profile section accessible from the Profile tab.



This is the user's central personal information and care-preference page.



A. Profile header



Display:



- Profile photo or initials.

- Full name.

- Email address.

- Phone number.

- Profile completion indicator.

- Edit Profile button.



Do not display sensitive information unnecessarily.



B. Personal information



Provide editable fields for:



- Full name.

- Date of birth.

- Gender, with an inclusive and appropriate selection model.

- Phone number.

- Email address.

- Residential area or address, when supplied by the user.

- Preferred language.

- Emergency contact details, if the user chooses to provide them.



Collect only information needed for a defined purpose.



C. Healthcare preferences



Allow users to record:



- Preferred facility type.

- Preferred specialists or services.

- Preferred consultation method.

- Accessibility requirements.

- Language preferences.

- Preferred appointment times.

- Insurance information, if applicable.

- Budget preferences, if the user chooses to provide them.



These preferences must help personalize facility recommendations without overriding clinical suitability or emergency guidance.



D. Medical profile



Create structured sections for:



- Allergies.

- Current medications.

- Existing medical conditions.

- Relevant medical history.

- Past procedures.

- Family medical history, where appropriate.

- Existing medical documents and test results.



Allow the user to mark information as unknown rather than forcing them to provide it.



Medical information must be treated as sensitive data and protected through backend authorization and appropriate security controls.



E. My health information



Provide links to:



- My Health dashboard.

- Measurements and body composition.

- Medical records.

- Prescriptions.

- Laboratory results.

- Imaging reports.

- Health summaries.



Display only actual or clearly labeled demonstration records.



F. Privacy and security



Include:



- Consent management.

- Data-sharing permissions.

- Authorized devices and sessions, where supported.

- Notification preferences.

- Account security.

- Account deletion request.

- Privacy policy.



G. Profile actions



Include:



- Edit Profile.

- Save Changes.

- Cancel.

- Sign Out.



Show loading, success, validation, and error states.



Changes must persist through the configured backend. If there is no backend, use clearly identified demonstration data rather than pretending changes are stored permanently.



---



5. MAIN PATIENT DASHBOARD



After onboarding and authentication, show a personalized TakeHealth home dashboard.



Include:



- A friendly welcome message.

- Profile avatar.

- A prominent health concern search field.

- Main CTA: "Find the Right Care".

- Secondary CTA: "Check My Health".

- Upcoming appointments.

- Recent health activity.

- Saved facilities.

- Health measurement summary.

- Notifications.

- Online/offline status.

- Pending synchronization indicator where relevant.



Include a short brand statement:



"Tell us what you need. We'll help you find facilities equipped to provide the right care."



Avoid overwhelming users with too many cards. Keep the main task prominent.



---



6. SMART SYMPTOM ASSESSMENT



Build a guided symptom assessment workflow.



Allow users to:



- Describe a symptom in natural language.

- Choose a symptom category.

- Enter when symptoms started.

- Describe severity.

- Answer relevant follow-up questions.

- Record relevant medical history.

- Add available measurements.

- Review responses before proceeding.



Use a conversational interface with progress indicators, answer chips, clear back navigation, and simple language.



Safety behavior



Provide a dedicated emergency warning state for potentially serious symptoms.



Emergency guidance must take priority over ordinary facility recommendations.



The production system must use clinically governed, validated triage rules and qualified clinical oversight. A general-purpose AI model must not independently diagnose users, prescribe treatment, or falsely reassure someone that a serious condition has been ruled out.



For the frontend prototype, use clearly labeled mock assessment scenarios.



---



7. TAKEHEALTH FACILITY-MATCHING ENGINE



This is the most important feature of the product.



Create a dedicated Find Care experience that matches the user's needs to healthcare facilities based on their capabilities.



Consider:



- Relevant clinical specialty.

- Required medical services.

- Diagnostic tests.

- Available equipment.

- Location and travel distance.

- Opening hours.

- Verified current availability.

- Appointment availability.

- Estimated costs.

- Accessibility.

- Patient preferences.

- Referral requirements.



Clinical suitability and urgency must take priority over distance, popularity, advertising, or commercial ranking.



Facility results



Each result card must display:



- Facility name.

- Facility image or placeholder.

- Facility type.

- Distance when available.

- Relevant specialties.

- Relevant diagnostic services.

- Equipment relevant to the patient's needs.

- Availability status.

- Estimated costs where supplied.

- Verification information.

- An explanation of why the facility matches.



Use clear status labels:



- Strong service match.

- Alternative option.

- Availability not confirmed.



Do not fabricate real facility partnerships, live availability, ratings, or prices.



Search and filters



Provide:



- Search by health concern or required service.

- Specialty filters.

- Diagnostic service filters.

- Equipment filters.

- Facility type filters.

- Distance filters.

- Cost filters.

- Opening-hour filters.

- Availability filters.

- Map and list views.



Use a modular maps integration. If no maps provider is configured, display a clear placeholder rather than fake live navigation.



Facility details



Show:



- Overview.

- Address.

- Directions.

- Contact details.

- Services and specialties.

- Diagnostic capabilities.

- Equipment.

- Operating hours.

- Estimated costs.

- Verification status.

- Availability information.

- Appointment request action.

- Save Facility action.



Clearly distinguish equipment ownership from actual current service availability.



---



8. MY HEALTH AND BODY COMPOSITION



Build a personal health dashboard that supports manual measurements and future device integrations.



Include:



- Blood pressure.

- Heart rate.

- Temperature.

- Weight.

- Height.

- Oxygen saturation.

- Body mass index, calculated from valid height and weight measurements.

- Body fat percentage when supported.

- Muscle-related measurements when supported.

- Other compatible body composition data.



Support:



- Manual data entry.

- Measurement history.

- Trend charts.

- Timestamps and measurement sources.

- Device connection UI.

- Future Bluetooth integrations.

- Supported Apple Health and Android health-platform integrations, where technically available and authorized.



Do not imply that the smartphone alone measures every health metric.



Distinguish manual readings, device readings, estimates, and clinically verified results.



Include an action to prepare a health summary for a selected healthcare facility.



---



9. PRE-CONSULTATION HEALTH SUMMARY



Allow users to prepare a structured report containing:



- Presenting symptoms.

- Relevant symptom responses.

- Medical history.

- Allergies.

- Current medications.

- Relevant health measurements.

- Existing test results.

- User notes.



Allow the user to review and edit the summary before sharing.



Require explicit consent and identify the recipient before any data-sharing action.



Share only the information required for the selected care purpose.



---



10. APPOINTMENTS AND CARE JOURNEY



Build screens for:



- Appointment requests.

- Upcoming appointments.

- Appointment details.

- Facility confirmation.

- Rescheduling.

- Cancellation.

- Consultation history.

- Referrals.

- Test results.

- Prescriptions.

- Follow-up activities.



Use distinct statuses:



- Draft.

- Requested.

- Awaiting confirmation.

- Confirmed.

- Rescheduled.

- Cancelled.

- Completed.



Never label a booking as confirmed without confirmation from the backend or participating facility.



---



11. CONNECTIVITY AND OFFLINE EXPERIENCE



Design TakeHealth for Nigerian mobile networks and intermittent electricity.



Provide:



- Lightweight screens.

- Clear connection status.

- Offline states.

- Locally saved drafts.

- Permitted cached information.

- Pending synchronization indicators.

- Automatic retry when connectivity returns.

- Duplicate-submission protection.

- Clear timestamps for the last successful synchronization.



Protect sensitive data with appropriate secure storage and encryption.



Do not pretend that live AI, current facility availability, or remote appointment services work without connectivity.



Make the difference between cached information and current information clear.



---



12. TECHNICAL IMPLEMENTATION



Inspect the existing Lovable project before making changes.



If starting from scratch, use the project's supported React and TypeScript setup with reusable components and responsive styling.



Organize the application into:



- Pages and routes.

- Shared UI components.

- Authentication.

- Client profile.

- Symptom assessment.

- Facility search and matching.

- Health measurements.

- Appointments.

- API service layer.

- Mock data.

- Integration adapters.



Use Supabase if appropriate for authentication, PostgreSQL data storage, and backend services.



If Supabase is not configured, implement a clearly separated mock data layer.



Keep AI provider credentials on the server. Do not place private keys in frontend environment variables exposed to the browser.



Prepare API interfaces for future connections to:



- AI services.

- Facility directories.

- Hospital management systems.

- Electronic medical records.

- Laboratory and imaging systems.

- Compatible health devices.

- Maps.

- Push notifications.

- SMS services.

- Payment services, if needed.



Use HL7 FHIR-compatible structures where appropriate for healthcare interoperability.



---



13. REQUIRED WORKING INTERACTIONS



Ensure that:



- The logo reveal transitions into onboarding.

- Onboarding navigation works.

- Onboarding completion is remembered.

- Authentication forms validate input.

- The dashboard navigates to the main modules.

- Users can complete the symptom assessment demo.

- Facility search returns relevant mock results.

- Filters update facility results.

- Facility cards open detail pages.

- Client Profile sections are navigable and editable.

- Health measurements can be entered and displayed.

- Trend charts render from demonstration data.

- Appointment requests show their actual demo status.

- Consent is required before simulated sharing.

- Offline states are understandable.

- Forms have loading, validation, success, and error states.

- Navigation works on mobile and desktop.



Use realistic but fictional demonstration data. Clearly label mock functionality.



Do not create buttons that look functional but do nothing.



14. FINAL PRODUCT EXPERIENCE



The finished TakeHealth interface should communicate a single, clear idea:



TakeHealth helps people move from a health concern to the right healthcare facility, with better information and less guesswork.



Prioritize these screens during implementation:



1. Animated "Hello, TakeHealth" onboarding.

2. Patient home dashboard.

3. Smart symptom assessment.

4. Intelligent facility-matching results.

5. Facility details.

6. Client Profile.

7. My Health dashboard.

8. Pre-consultation summary.

9. Appointment tracking.



Build the actual connected frontend, not just a set of screenshots.



When finished, summarize the screens implemented, working interactions, mock integrations, and the remaining backend work needed for production. Use the attached logo

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/180176a5-3793-4b81-a776-1c4ce575ba64).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
