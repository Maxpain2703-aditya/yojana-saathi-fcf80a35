
CREATE TYPE public.app_role AS ENUM ('admin','user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  date_of_birth date,
  gender text,
  state text,
  district text,
  area_type text,
  marital_status text,
  family_size integer,
  social_category text,
  minority boolean DEFAULT false,
  disability boolean DEFAULT false,
  ex_serviceman boolean DEFAULT false,
  annual_income numeric,
  income_source text,
  bpl boolean DEFAULT false,
  ration_card_type text,
  has_bank_account boolean DEFAULT true,
  existing_benefits text[],
  highest_qualification text,
  education_status text,
  course text,
  academic_level text,
  percentage numeric,
  is_student boolean DEFAULT false,
  employment_status text,
  job_type text,
  occupation text,
  business_status text,
  housing_status text,
  land_ownership boolean DEFAULT false,
  land_size_acres numeric,
  irrigation text,
  crop_type text,
  livestock boolean DEFAULT false,
  farmer_category text,
  has_electricity boolean,
  has_toilet boolean,
  has_lpg boolean,
  has_water boolean,
  special_circumstances text[],
  onboarding_step integer NOT NULL DEFAULT 0,
  onboarding_complete boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile" ON public.profiles FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, state, district)
  VALUES (NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'phone',
    NEW.raw_user_meta_data ->> 'state',
    NEW.raw_user_meta_data ->> 'district')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user') ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  icon text
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories public read" ON public.categories FOR SELECT USING (true);
CREATE POLICY "categories admin write" ON public.categories FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.schemes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text NOT NULL,
  category_slug text NOT NULL,
  government_level text NOT NULL DEFAULT 'central',
  state text,
  department text,
  benefits text,
  benefit_amount text,
  benefit_type text,
  min_age integer,
  max_age integer,
  gender text,
  income_limit numeric,
  occupation text[],
  education_requirement text,
  area_requirement text,
  category_requirement text[],
  disability_required boolean DEFAULT false,
  farmer_required boolean DEFAULT false,
  student_required boolean DEFAULT false,
  employment_requirement text,
  documents_required text[],
  application_process text[],
  official_url text,
  official_source text,
  deadline date,
  last_verified date,
  is_demo boolean NOT NULL DEFAULT true,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.schemes TO anon, authenticated;
GRANT ALL ON public.schemes TO service_role;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "schemes public read" ON public.schemes FOR SELECT USING (active = true);
CREATE POLICY "schemes admin write" ON public.schemes FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER schemes_updated BEFORE UPDATE ON public.schemes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.saved_schemes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scheme_id uuid NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, scheme_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_schemes TO authenticated;
GRANT ALL ON public.saved_schemes TO service_role;
ALTER TABLE public.saved_schemes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own saved" ON public.saved_schemes FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scheme_id uuid NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'planning',
  application_date date,
  application_number text,
  expected_result_date date,
  notes text,
  documents jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applications TO authenticated;
GRANT ALL ON public.applications TO service_role;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own applications" ON public.applications FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER applications_updated BEFORE UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.categories (slug, name, description, icon) VALUES
 ('education','Education','Fee support, coaching and learning programmes','GraduationCap'),
 ('scholarships','Scholarships','Merit and means based scholarships','Award'),
 ('employment','Employment','Jobs, skilling and livelihood support','Briefcase'),
 ('housing','Housing','Home construction and rent support','Home'),
 ('agriculture','Agriculture','Farming, irrigation and input support','Sprout'),
 ('healthcare','Healthcare','Treatment cover and health assistance','HeartPulse'),
 ('financial','Financial Assistance','Direct benefit transfer and credit','IndianRupee'),
 ('women-child','Women & Child Welfare','Maternity, girl child and safety','Baby'),
 ('senior','Senior Citizens','Pension and elderly care','UserRound'),
 ('disability','Disability Support','Aids, pension and accessibility','Accessibility'),
 ('business','Business & Entrepreneurship','Loans and startup support','Store'),
 ('rural','Rural Development','Village infrastructure and livelihoods','TreePine');

INSERT INTO public.schemes (slug,name,description,category_slug,government_level,state,department,benefits,benefit_amount,benefit_type,min_age,max_age,gender,income_limit,occupation,education_requirement,area_requirement,category_requirement,disability_required,farmer_required,student_required,employment_requirement,documents_required,application_process,official_url,official_source,deadline,last_verified) VALUES
('pm-kisan','PM Kisan Samman Nidhi','Income support for land-holding farmer families, paid in three instalments a year.','agriculture','central',NULL,'Ministry of Agriculture & Farmers Welfare','Direct income support credited to the bank account.','₹6,000 / year','Direct benefit transfer',18,NULL,NULL,NULL,ARRAY['farmer'],NULL,NULL,NULL,false,true,false,NULL,ARRAY['Aadhaar','Land ownership record','Bank account details'],ARRAY['Register on the official PM Kisan portal','Complete e-KYC with Aadhaar','Get land records verified by the village officer','Track instalment status online'],'https://pmkisan.gov.in','pmkisan.gov.in',NULL,'2026-06-01'),
('pmay-gramin','Pradhan Mantri Awaas Yojana (Gramin)','Assistance to rural households without a pucca house to build a basic dwelling unit.','housing','central',NULL,'Ministry of Rural Development','Construction assistance plus support for a toilet and job-card wage days.','₹1.20 - ₹1.30 lakh','Construction grant',18,NULL,NULL,300000,NULL,NULL,'rural',NULL,false,false,false,NULL,ARRAY['Aadhaar','Income certificate','Bank account details','Job card (if available)'],ARRAY['Verify your name in the beneficiary list','Apply through the Gram Panchayat / Awaas Soft','Site verification and sanction','Instalments released as construction progresses'],'https://pmayg.nic.in','pmayg.nic.in',NULL,'2026-06-01'),
('ayushman-bharat','Ayushman Bharat PM-JAY','Health cover for secondary and tertiary hospitalisation for eligible low-income families.','healthcare','central',NULL,'National Health Authority','Cashless treatment at empanelled hospitals for the whole family.','₹5,00,000 / family / year','Health insurance',NULL,NULL,NULL,300000,NULL,NULL,NULL,NULL,false,false,false,NULL,ARRAY['Aadhaar','Ration card','Family ID / SECC verification'],ARRAY['Check eligibility on the PM-JAY portal','Visit a Common Service Centre or empanelled hospital','Get the Ayushman card generated','Use the card for cashless treatment'],'https://pmjay.gov.in','pmjay.gov.in',NULL,'2026-06-01'),
('nsp-post-matric','National Scholarship - Post Matric','Scholarship for students from reserved and low income categories studying after class 10.','scholarships','central',NULL,'Ministry of Social Justice & Empowerment','Course fee reimbursement and monthly maintenance allowance.','₹10,000 - ₹1,20,000 / year','Scholarship',15,35,NULL,250000,NULL,'class-10','',ARRAY['sc','st','obc','ebc'],false,false,true,NULL,ARRAY['Aadhaar','Income certificate','Caste certificate','Previous marksheet','Bank account details','Institution verification'],ARRAY['Register on the National Scholarship Portal','Fill the post-matric application','Get your institution to verify','Track sanction and disbursal'],'https://scholarships.gov.in','scholarships.gov.in','2026-10-31','2026-06-01'),
('pm-vidyalaxmi','Education Loan Interest Subvention','Interest support on education loans for higher studies for students from modest income families.','education','central',NULL,'Ministry of Education','Interest subsidy during the moratorium period of the education loan.','Up to full interest during study period','Interest subsidy',17,40,NULL,800000,NULL,'class-12',NULL,NULL,false,false,true,NULL,ARRAY['Aadhaar','Admission letter','Income certificate','Bank loan documents'],ARRAY['Get admission to a recognised institution','Apply for the education loan through the portal','Submit income proof to the bank','Subsidy is credited to the loan account'],'https://www.vidyalakshmi.co.in','vidyalakshmi.co.in',NULL,'2026-06-01'),
('pmegp','Prime Minister Employment Generation Programme','Credit-linked subsidy to set up a new micro enterprise in manufacturing or services.','business','central',NULL,'Ministry of MSME','Margin money subsidy of 15-35% on the project cost.','Up to ₹50 lakh project','Subsidised loan',18,NULL,NULL,NULL,ARRAY['entrepreneur','self-employed','unemployed'],'class-8',NULL,NULL,false,false,false,NULL,ARRAY['Aadhaar','Project report','Educational certificate','Bank account details','Caste certificate (if applicable)'],ARRAY['Prepare a project report','Apply on the PMEGP e-portal','District task force interview','Bank sanction and subsidy claim'],'https://www.kviconline.gov.in/pmegpeportal','kviconline.gov.in','2026-12-31','2026-06-01'),
('nsap-old-age-pension','Indira Gandhi National Old Age Pension','Monthly pension for senior citizens from below-poverty-line households.','senior','central',NULL,'Ministry of Rural Development','Monthly pension credited to the bank or post office account.','₹200 - ₹1,000 / month','Pension',60,NULL,NULL,120000,NULL,NULL,NULL,NULL,false,false,false,NULL,ARRAY['Aadhaar','Age proof','BPL card','Bank account details'],ARRAY['Apply at the Block / Municipality office or state portal','Verification by the local authority','Sanction order issued','Pension credited monthly'],'https://nsap.nic.in','nsap.nic.in',NULL,'2026-06-01'),
('nsap-disability-pension','Indira Gandhi National Disability Pension','Monthly pension for persons with severe disability from low income households.','disability','central',NULL,'Ministry of Rural Development','Monthly pension support for persons with 80%+ disability.','₹300 - ₹1,500 / month','Pension',18,79,NULL,120000,NULL,NULL,NULL,NULL,true,false,false,NULL,ARRAY['Aadhaar','Disability certificate','BPL card','Bank account details'],ARRAY['Obtain a UDID / disability certificate','Apply at the Block office or state portal','Verification and sanction','Pension credited monthly'],'https://nsap.nic.in','nsap.nic.in',NULL,'2026-06-01'),
('pmmvy','Pradhan Mantri Matru Vandana Yojana','Maternity benefit for pregnant women and lactating mothers for the first living child.','women-child','central',NULL,'Ministry of Women & Child Development','Conditional cash transfer in instalments for maternity support.','₹5,000','Cash transfer',19,50,'female',NULL,NULL,NULL,NULL,NULL,false,false,false,NULL,ARRAY['Aadhaar','MCP card','Bank account details'],ARRAY['Register the pregnancy at the Anganwadi centre','Submit the application form','Instalments released after ANC checkups','Track status through the Anganwadi worker'],'https://wcd.nic.in','wcd.nic.in',NULL,'2026-06-01'),
('pmsby','Pradhan Mantri Suraksha Bima Yojana','Very low premium accidental death and disability insurance for bank account holders.','financial','central',NULL,'Department of Financial Services','Accident cover with a nominal annual premium auto-debited from the bank account.','₹2,00,000 cover','Insurance',18,70,NULL,NULL,NULL,NULL,NULL,NULL,false,false,false,NULL,ARRAY['Aadhaar','Bank account details','Nominee details'],ARRAY['Visit your bank branch or net banking','Give consent for auto-debit of the premium','Cover renews every year'],'https://jansuraksha.gov.in','jansuraksha.gov.in',NULL,'2026-06-01'),
('pmkvy','Pradhan Mantri Kaushal Vikas Yojana','Free short-term skill training and certification for youth looking for work.','employment','central',NULL,'Ministry of Skill Development','Free training, assessment, certification and placement assistance.','Free training + certification','Skill training',15,45,NULL,NULL,ARRAY['unemployed','student','gig-worker','daily-wage'],NULL,NULL,NULL,false,false,false,'unemployed',ARRAY['Aadhaar','Educational certificate','Bank account details'],ARRAY['Find a training centre on the Skill India portal','Enrol in a job role of your choice','Complete training and assessment','Receive certificate and placement support'],'https://www.skillindiadigital.gov.in','skillindiadigital.gov.in',NULL,'2026-06-01'),
('mgnrega','Mahatma Gandhi NREGA','Guaranteed wage employment for rural households willing to do unskilled manual work.','rural','central',NULL,'Ministry of Rural Development','At least 100 days of wage employment per rural household in a financial year.','State notified daily wage','Wage employment',18,NULL,NULL,NULL,NULL,NULL,'rural',NULL,false,false,false,NULL,ARRAY['Aadhaar','Residence proof','Photograph','Bank account details'],ARRAY['Apply for a job card at the Gram Panchayat','Submit a written demand for work','Work allotted within 15 days','Wages credited to the bank account'],'https://nrega.nic.in','nrega.nic.in',NULL,'2026-06-01'),
('kcc','Kisan Credit Card','Short term crop credit at a concessional interest rate for farmers.','agriculture','central',NULL,'Department of Financial Services','Working capital for cultivation with interest subvention on prompt repayment.','Up to ₹3,00,000','Subsidised credit',18,75,NULL,NULL,ARRAY['farmer'],NULL,NULL,NULL,false,true,false,NULL,ARRAY['Aadhaar','Land records','Bank account details','Crop details'],ARRAY['Apply at your bank branch or the KCC portal','Submit land records','Bank appraisal and card issue','Draw and repay within the season'],'https://www.myscheme.gov.in','myscheme.gov.in',NULL,'2026-06-01'),
('pm-ujjwala','Pradhan Mantri Ujjwala Yojana','LPG connection support for women from low income households without a gas connection.','women-child','central',NULL,'Ministry of Petroleum & Natural Gas','Free LPG connection with deposit-free cylinder and first refill support.','Connection + first refill','Subsidy',18,NULL,'female',300000,NULL,NULL,NULL,NULL,false,false,false,NULL,ARRAY['Aadhaar','Ration card','Bank account details','Address proof'],ARRAY['Apply at a nearby LPG distributor or online','Submit KYC documents','Verification of household','Connection installed'],'https://www.pmuy.gov.in','pmuy.gov.in',NULL,'2026-06-01'),
('wb-kanyashree','Kanyashree Prakalpa','West Bengal scheme supporting unmarried girl students to continue their education.','scholarships','state','West Bengal','Government of West Bengal','Annual scholarship and a one-time grant at 18 years of age.','₹1,000 / year + ₹25,000 one time','Scholarship',13,18,'female',120000,NULL,'class-8',NULL,NULL,false,false,true,NULL,ARRAY['Aadhaar','Institution certificate','Income certificate','Bank account details','Unmarried declaration'],ARRAY['Collect the form from your school or apply online','Institution verifies enrolment','District approval','Amount credited to the bank account'],'https://wbkanyashree.gov.in','wbkanyashree.gov.in','2026-10-15','2026-06-01'),
('mh-shiksha','State Merit Scholarship (Maharashtra)','Maharashtra scholarship for meritorious students from low income families in higher education.','education','state','Maharashtra','Government of Maharashtra','Tuition fee support and maintenance allowance for the course duration.','Up to ₹50,000 / year','Scholarship',17,30,NULL,800000,NULL,'class-12',NULL,NULL,false,false,true,NULL,ARRAY['Aadhaar','Domicile certificate','Income certificate','Previous marksheet','Bank account details'],ARRAY['Register on MahaDBT','Apply under the relevant scholarship','College verification','Disbursal to the bank account'],'https://mahadbtmahait.gov.in','mahadbtmahait.gov.in','2026-11-30','2026-06-01'),
('sukanya','Sukanya Samriddhi Yojana','Small savings scheme for a girl child with a high fixed interest rate and tax benefit.','women-child','central',NULL,'Department of Posts','Long term savings account for the girl child with attractive interest.','Interest on deposits up to ₹1.5 lakh / year','Savings scheme',NULL,10,'female',NULL,NULL,NULL,NULL,NULL,false,false,false,NULL,ARRAY['Girl child birth certificate','Aadhaar of guardian','Address proof'],ARRAY['Visit a post office or authorised bank','Fill the account opening form','Deposit the minimum amount','Continue annual deposits'],'https://www.indiapost.gov.in','indiapost.gov.in',NULL,'2026-06-01'),
('standup-india','Stand-Up India','Bank loans for SC/ST and women entrepreneurs to set up a greenfield enterprise.','business','central',NULL,'Department of Financial Services','Composite loan for a new manufacturing, services or trading enterprise.','₹10 lakh - ₹1 crore','Bank loan',18,NULL,NULL,NULL,ARRAY['entrepreneur','self-employed'],NULL,NULL,ARRAY['sc','st'],false,false,false,NULL,ARRAY['Aadhaar','Project report','Caste certificate (if applicable)','Bank account details'],ARRAY['Prepare a business plan','Apply on the Stand-Up India portal','Bank appraisal','Loan sanction and disbursal'],'https://www.standupmitra.in','standupmitra.in',NULL,'2026-06-01');
