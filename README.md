# Benefits Buddy

Build a Full-Stack Web Application: Yojana Saathi 🇮🇳

Build a production-quality, modern full-stack web application called “Yojana Saathi”.

1. Core Concept

Yojana Saathi is an Indian government-scheme discovery and eligibility platform.

The goal is simple:

A user enters their personal, demographic, financial, educational, occupational, and other relevant information once, and Yojana Saathi analyzes that information to identify government schemes, subsidies, scholarships, welfare programs, financial assistance, healthcare benefits, employment programs, housing schemes, agricultural schemes, educational benefits, and other government aids that the user may be eligible for.

The application should make government benefits easier to discover for ordinary Indian citizens.

Do NOT make the app feel like a boring government portal.

It should feel like a polished modern fintech/social-impact product with an extremely simple UX.

2. Technology Stack

Use the following technologies:

Frontend

React.js

JavaScript only

Vite

React Router

Tailwind CSS

Modern responsive UI

Lucide React or another clean icon library

Recharts for charts/visualizations where useful

Backend

Node.js

Express.js

JavaScript only

REST API architecture

Database / Authentication

Supabase

Supabase PostgreSQL database

Supabase Authentication

Email/password authentication

Google OAuth if practical

Important

DO NOT USE TYPESCRIPT.

Use:

.js

.jsx

Do not create .ts or .tsx files.

Keep the code modular and production-oriented.

3. Brand

Application name:

Yojana Saathi

Tagline:

“Your Benefits. Your Rights. Your Saathi.”

Alternative supporting tagline:

“Discover the government benefits you may be eligible for.”

The name should appear prominently in the navbar and authentication screens.

Create a simple modern logo combining:

an abstract Indian tricolor motif

a subtle helping-hand / people / connection symbol

optionally a minimal Ashoka Chakra-inspired circular element

Do NOT copy the official Indian government emblem.

4. Visual Design

Use an elegant Indian-inspired design.

Primary visual inspiration:

🇮🇳 Indian tricolor

Use tasteful versions of:

Saffron

White

India green

Navy/blue accents inspired by the Ashoka Chakra

Do NOT make the entire website bright orange/green.

The tricolor should be used subtly and professionally.

Design language

Use:

White / very light backgrounds

Rounded cards

Soft shadows

Glassmorphism only where appropriate

Large readable typography

Excellent spacing

Smooth hover animations

Subtle gradients

Clean icons

Modern dashboards

Accessible contrast

Mobile-first responsive design

The website should look similar in polish to modern:

fintech applications

welfare/social-impact platforms

modern banking dashboards

premium SaaS products

but maintain an Indian identity.

5. Landing Page

Create an impressive landing page.

Hero section

Large headline:

“Find the Government Benefits You’re Eligible For.”

Supporting text:

“Tell Yojana Saathi a little about yourself. We’ll help you discover government schemes, subsidies, scholarships and support programs that may match your situation.”

Primary CTA:

Find My Schemes

Secondary CTA:

Explore Schemes

Add an attractive illustration showing:

Indian citizen

digital government services

documents

benefits

money/support

education

healthcare

Use subtle tricolor accents.

6. Landing Page Sections

Create:

Hero

Headline + CTA + visual.

How It Works

3–4 steps:

Create your profile

Tell us about your situation

Yojana Saathi analyzes eligibility

Discover your benefits

Categories

Show beautiful cards for:

🎓 Education

💼 Employment

🏠 Housing

🌾 Agriculture

🏥 Healthcare

💰 Financial Assistance

👩 Women & Child Welfare

👴 Senior Citizens

♿ Disability Support

🏭 Business & Entrepreneurship

🧑‍🎓 Scholarships

🚜 Rural Development

Why Yojana Saathi?

Cards explaining:

Personalized recommendations

Eligibility matching

Central + State schemes

Easy-to-understand explanations

Application guidance

Saved schemes

Deadline reminders

Statistics section

Display attractive counters such as:

Schemes discovered

Categories covered

States supported

Users helped

Use placeholder values initially and structure the application so these can later come from the database.

FAQ

Include questions such as:

What is Yojana Saathi?

Is Yojana Saathi a government website?

How does eligibility matching work?

Is my information safe?

Can I apply directly through Yojana Saathi?

Are state government schemes included?

Clearly state:

Yojana Saathi is an independent information and discovery platform and is not itself a government department.

7. Authentication

Create beautiful authentication pages.

Register

Fields:

Full Name

Email

Password

Confirm Password

Phone Number

State

City/District

Allow:

Continue with Google

Login

Email

Password

Remember me

Forgot password

Google login

Security

Use Supabase Authentication.

Never store raw passwords manually.

Add proper:

validation

error messages

loading states

success states

session handling

protected routes

8. User Onboarding

After registration, take the user through a friendly onboarding wizard.

Do NOT dump 30 fields on one page.

Break it into multiple steps.

Show a progress indicator:

Step 1 of 7

Allow:

Back

Next

Save & Continue Later

9. User Profile Information

Collect only information relevant to scheme eligibility.

Basic Information

Full name

Date of birth / age

Gender

State

District

Rural / Urban

Marital status

Number of family members

Social / Demographic Information

Where relevant:

Social category

Minority status

Special demographic eligibility

Disability status

Veteran/ex-serviceman status

Be sensitive with these fields and explain why information may be requested.

10. Financial Information

Create a financial profile section.

Fields:

Annual household income

Monthly income

Income source

Employment status

Family income

BPL status if applicable

Ration card type

Bank account availability

Existing government benefits

Do NOT ask for unnecessary banking credentials.

Never ask users for:

passwords

ATM PIN

UPI PIN

CVV

full card details

11. Education Information

Collect:

Highest qualification

Current education status

School/college/university status

Course

Academic level

Marks/percentage where relevant

Student status

Scholarship status

Support:

School

Undergraduate

Postgraduate

PhD

Vocational training

ITI

Diploma

Competitive exam preparation

12. Employment & Career

Fields:

Employment status

Job type

Government/private/self-employed

Unemployed

Student

Entrepreneur

Farmer

Gig worker

Daily wage worker

Retired

Looking for work

Additional information should dynamically appear based on selection.

For example:

If user selects Farmer, ask relevant agricultural questions.

If user selects Student, ask education-related questions.

If user selects Entrepreneur, ask business-related questions.

This is important.

The onboarding should be dynamic, not a huge static questionnaire.

13. Housing Information

Collect relevant information such as:

Own/rent/live with family

Rural/urban

House ownership

Housing condition

Land ownership where relevant

Electricity availability

Toilet availability

Water access

LPG connection

Household facilities

Only collect fields necessary for matching.

14. Agriculture Profile

If the user is a farmer, show:

Land ownership

Approximate land size

Irrigation

Crop type

Livestock

Farmer category

Agricultural equipment

Farming activity

Location

Use conditional questions.

15. Special Circumstances

Allow users to indicate applicable situations:

Senior citizen

Person with disability

Woman

Widow

Single parent

Student

Farmer

Unemployed

Entrepreneur

Veteran

Low-income household

Rural household

Other relevant circumstances

Do not assume eligibility solely based on these labels.

16. Scheme Matching Engine

This is the core feature.

Build a backend eligibility matching system.

Each scheme in the database should have structured eligibility criteria.

Example scheme structure:

scheme_name
description
category
government_level
state
min_age
max_age
gender
income_limit
occupation
education_requirement
residence_requirement
rural_requirement
urban_requirement
category_requirement
disability_requirement
farmer_requirement
student_requirement
employment_requirement
documents_required
benefits
application_url
official_source
deadline
active


The matching engine should compare the user's profile against the scheme requirements.

17. Eligibility Results

After onboarding, show:

“Your Personalized Benefits”

Example:

You may be eligible for 17 schemes

Break them into:

🟢 Highly Eligible

Very strong match.

🟡 Possibly Eligible

User appears to qualify, but additional conditions/documents may be required.

🔴 Not Currently Eligible

Explain why.

Do not simply show “Eligible / Not Eligible.”

Explain the reasoning.

Example:

Why you may qualify

✓ Your age falls within the required range
✓ Your household income is below the stated threshold
✓ You live in West Bengal
✓ You meet the education requirement

And:

What may be missing

• Income certificate
• Required residence document

18. Scheme Cards

Create beautiful scheme cards.

Each card should show:

Scheme name

Category

Government level

Benefit amount/type

Eligibility match percentage

Short description

Important deadline

Required documents

“View Details”

“Save Scheme”

Example:

🎓 Education Support Scheme

92% Match

“Financial assistance for eligible students pursuing higher education.”

Potential Benefit

₹XX,XXX / year

Buttons:

View Eligibility

Save

19. Scheme Detail Page

Create a detailed page for every scheme.

Sections:

Overview

What is the scheme?

Who Can Benefit?

Simple explanation.

Your Eligibility

Personalized explanation based on user's profile.

Benefits

Clearly show:

financial assistance

subsidy

scholarship

insurance

training

employment

other benefits

Eligibility Criteria

Full criteria.

Documents Required

Example:

Aadhaar

Income certificate

Residence certificate

Educational certificate

Bank account details

Never ask users to enter sensitive authentication credentials.

How to Apply

Step-by-step instructions.

Official Website

Provide a prominent link to the official government source.

Important Dates

Application opening/closing dates where available.

Disclaimer

Clearly indicate that final eligibility is determined by the relevant government authority.

20. Search & Explore

Create a powerful scheme discovery page.

Users can search:

“scholarship”

“farmer”

“housing”

“women”

“unemployment”

etc.

Filters:

Category

State

Central / State

Age

Occupation

Income range

Education

Rural/Urban

Gender

Application status

Deadline

Benefit type

Sorting:

Best Match

Recently Added

Deadline Soon

Highest Benefit

Popular

21. Personalized Dashboard

After login, dashboard should show:

Greeting

“Good morning, [Name] 👋”

Eligibility Summary

Example:

17 potential schemes found

Categories

Education — 5

Finance — 3

Housing — 2

Healthcare — 4

Employment — 3

Recommended For You

Top 5 matches.

Important Deadlines

Schemes with approaching deadlines.

Saved Schemes

Quick access.

Profile Completion

Example:

Profile 82% complete

“Complete your profile to discover more benefits.”

22. Benefits Wallet

Create a section called:

My Benefits

Users can track schemes they are:

Interested in

Saved

Applying for

Applied

Approved

Receiving

Expired

This acts like a personal government-benefits tracker.

23. Application Tracker

Allow users to manually track applications.

Fields:

Scheme

Application date

Application number

Status

Expected result date

Notes

Statuses:

Planning

Documents Required

Applied

Under Review

Approved

Rejected

Benefit Received

Create a timeline UI.

24. Document Checklist

For each scheme, automatically generate:

Your Application Checklist

Example:

Aadhaar

Income Certificate

Residence Certificate

Bank Account

Educational Certificate

Allow users to mark documents as:

Available

Need to obtain

Uploaded

If implementing uploads, use secure Supabase Storage.

25. Notifications

Create notification support for:

New eligible schemes

Application deadlines

Saved scheme deadlines

Profile completion

Application tracker updates

Example:

🔔

Deadline approaching

“Your saved scholarship application closes in 5 days.”

26. AI Assistant

Add a section called:

Saathi AI

A friendly assistant that helps users understand government schemes.

Example questions:

“Which schemes can help me pay for college?”

“Are there schemes for farmers?”

“What documents do I need?”

“Why am I not eligible for this scheme?”

“What benefits can a senior citizen receive?”

The assistant should answer using the scheme database whenever possible.

Avoid presenting uncertain information as fact.

Include:

“Always verify final eligibility and application requirements with the official government source.”

If an AI API is not configured, create the UI and a clean backend interface/stub so an AI provider can be connected later.

27. Comparison Feature

Allow users to select multiple schemes and compare them.

Comparison table:

FeatureScheme AScheme BEligibility......Benefit......Income Limit......Documents......Deadline......Application......

Make this mobile-friendly.

28. Eligibility Simulator

Add a quick tool:

“Could I qualify?”

Users can answer a small number of questions without creating an account.

Show preliminary matching results.

Then encourage:

“Create your free profile for more accurate personalized recommendations.”

29. Regional Support

Structure the database so schemes can belong to:

Central Government

State Government

Union Territory

Initially support Indian states and union territories.

Allow filtering by state.

For the architecture, do not hard-code everything specifically for one state.

30. Admin Dashboard

Create an admin dashboard.

Admin should be able to:

Add schemes

Edit schemes

Delete/deactivate schemes

Manage categories

Manage eligibility criteria

Add official links

Add deadlines

View users

View application statistics

View popular schemes

Manage announcements

Create role-based access:

User

Admin

Do not expose admin functionality to normal users.

31. Scheme Database

Create a proper relational database structure in Supabase.

Suggested tables:

users/profiles

id
auth_user_id
full_name
date_of_birth
gender
state
district
rural_urban
marital_status
family_size
created_at
updated_at


financial_profiles

id
user_id
annual_income
employment_status
income_source
bpl_status
ration_card_type


education_profiles

id
user_id
highest_qualification
education_status
course
institution_type
percentage


employment_profiles

id
user_id
occupation
employment_type
business_status


schemes

id
name
slug
description
category_id
government_level
state
benefits
eligibility_rules
documents_required
application_process
official_url
deadline
active
created_at
updated_at


categories

id
name
description
icon


saved_schemes

id
user_id
scheme_id
created_at


applications

id
user_id
scheme_id
status
application_date
application_number
notes
updated_at


Use Supabase Row Level Security properly.

Users should only be able to access their own private profile/application data.

32. Privacy & Security

This application handles potentially sensitive personal information.

Implement strong privacy practices.

Important:

Supabase Auth

Row Level Security

Proper authorization

Server-side validation

Input validation

Avoid exposing private user data

Do not store unnecessary sensitive information

Do not collect passwords outside Supabase Auth

Do not collect Aadhaar numbers unless absolutely necessary

Do not collect bank PINs, CVVs, UPI PINs or passwords

Use secure environment variables

Never expose Supabase service-role keys in the frontend

Add a privacy page explaining what information is collected and why.

33. Important Disclaimer

Make it extremely clear throughout the application:

Yojana Saathi is an independent platform designed to help users discover government schemes and benefits. It is not a government website and is not affiliated with the Government of India unless explicitly stated.

Eligibility results are informational.

Final eligibility is determined by the relevant government authority.

Official government links should be shown whenever possible.

34. Accessibility

Make the app accessible.

Include:

keyboard navigation

readable font sizes

high contrast

proper labels

accessible form errors

screen-reader-friendly elements

focus states

responsive design

35. Mobile Experience

This is extremely important.

Many Indian users will access the application through mobile devices.

The entire application must work beautifully on:

Android phones

iPhones

tablets

laptops

desktops

Make the dashboard mobile-first.

Use bottom navigation on mobile where appropriate.

36. UX Details

Add polished micro-interactions:

Loading skeletons

Progress indicators

Toast notifications

Empty states

Error states

Confirmation dialogs

Smooth transitions

Hover effects

Form autosave where appropriate

Avoid excessive animations.

The application should feel fast.

37. Example User Journey

Implement this complete flow:

Landing Page

↓

Register

↓

Onboarding

↓

Basic Information

↓

Financial Information

↓

Education

↓

Employment

↓

Additional Information

↓

Profile Complete

↓

Matching Engine

↓

“🎉 We found 17 potential schemes for you”

↓

Personalized Dashboard

↓

Scheme Details

↓

Save Scheme

↓

Document Checklist

↓

Application Tracker

↓

Notifications

38. Data Accuracy Architecture

Do NOT randomly invent government schemes in the production architecture.

Design the scheme database so information can be verified and updated.

Each scheme should contain:

Official source

Last verified date

Government department

Government level

Application URL

Eligibility criteria

Benefit information

Active/inactive status

Add:

“Last verified: [date]”

to scheme pages.

If seed data is needed for development, clearly mark it as:

DEMO DATA

and make the architecture ready for replacing it with verified government data.

39. Search Engine Optimization

Add:

proper page titles

meta descriptions

semantic HTML

Open Graph metadata

clean URLs

sitemap-ready architecture

Examples:

/schemes

/schemes/:slug

/categories/:category

/states/:state

/dashboard

/profile

40. Suggested Navigation

Desktop navbar:

Yojana Saathi

Home

Explore Schemes

How It Works

Categories

About

Right side:

Login

Get Started

After login:

Dashboard

My Benefits

Explore

Saved

Applications

Saathi AI

Profile

41. Footer

Include:

Yojana Saathi

“Your Benefits. Your Rights. Your Saathi.”

Links:

About

Contact

Privacy Policy

Terms

Disclaimer

Accessibility

Help

Also include:

Not an official government website.

42. Code Architecture

Use a clean structure.

Frontend:

src/
  components/
  pages/
  layouts/
  hooks/
  services/
  utils/
  context/
  assets/
  routes/


Backend:

server/
  controllers/
  routes/
  middleware/
  services/
  utils/
  models/
  config/


Keep business logic separate from routes/controllers.

Use environment variables.

43. API Structure

Create REST APIs such as:

POST /api/auth/profile

GET /api/schemes

GET /api/schemes/:id

GET /api/schemes/recommended

POST /api/schemes/:id/save

DELETE /api/schemes/:id/save

GET /api/saved-schemes

GET /api/applications

POST /api/applications

PUT /api/applications/:id

GET /api/categories

GET /api/states

POST /api/eligibility/check


Add authentication middleware where required.

44. Matching Algorithm

Build a transparent scoring system.

For example:

Income match        → 20 points
Age match            → 15 points
State match          → 15 points
Occupation match     → 15 points
Education match      → 10 points
Gender condition     → 5 points
Rural/urban          → 5 points
Special conditions   → 15 points


Normalize into a percentage.

However, hard eligibility requirements must override the score.

For example:

If a scheme requires:

Age >= 60

and the user is 25,

the application should not call them eligible merely because they have a high score.

Use three states:

eligible
possibly_eligible
not_eligible


Provide an explanation for every result.

45. Intelligent Conditional Questions

The onboarding system should become smarter as users answer questions.

Example:

If:

occupation = farmer

show agricultural questions.

If:

student = true

show education questions.

If:

employment_status = unemployed

show employment-support questions.

If:

age >= 60

show senior-citizen-related questions.

If:

business_owner = true

show entrepreneurship questions.

Do not overwhelm users with irrelevant questions.

46. Dashboard Design

Make the dashboard visually impressive.

Top:

Good afternoon, [Name] 👋

Your Yojana Saathi

Then:

Your Eligibility

17 potential schemes

A large circular progress visualization.

Then cards:

5 Education

4 Healthcare

3 Financial

2 Housing

3 Employment

Then:

Recommended For You

Large scheme cards.

Then:

Deadlines

Timeline-style list.

Then:

Complete Your Profile

Progress bar.

47. Empty States

Design meaningful empty states.

For example:

“No saved schemes yet.”

“Explore schemes and save the ones you want to revisit.”

Button:

Explore Schemes

48. Error Handling

Do not show technical errors like:

500 Internal Server Error

to users.

Instead:

“Something went wrong while loading your schemes. Please try again.”

Provide retry buttons.

49. Performance

Optimize for low-bandwidth connections.

Avoid unnecessarily large images.

Lazy-load images.

Keep JavaScript bundles reasonable.

Use skeleton loading states.

50. Final Product Quality

The finished product should feel like a serious startup/product rather than a simple CRUD project.

Prioritize:

Beautiful UI

Excellent UX

Strong mobile experience

Accurate eligibility architecture

Secure authentication

Proper Supabase integration

Clear personalized recommendations

Explainable eligibility results

Search/filtering

Application tracking

Notifications

Admin management

Build the core functionality fully rather than creating many fake buttons.

If a feature cannot be fully connected yet, create a clean, functional placeholder architecture rather than pretending it works.

FINAL REQUIREMENT

Generate the application as a complete React + Node.js + Express + Supabase JavaScript application.

NO TYPESCRIPT.

Use JavaScript throughout.

Make the UI polished, modern, responsive, accessible, Indian-inspired, and visually impressive.

The primary goal is:

A user should be able to tell Yojana Saathi about themselves once and immediately understand which government benefits they may qualify for, why they may qualify, what they could receive, what documents they need, and how to apply through the official source.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8ae12d5c-e92b-45d5-95c3-85d5c5162fb6).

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
