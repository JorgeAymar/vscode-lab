--
-- PostgreSQL database dump
--

\restrict Noo5MQoOLGw8e7PJEymIRX3ShNxntXQXjwNrVu6uJJAkzxEqzQz4Naa82cplofz

-- Dumped from database version 15.17
-- Dumped by pg_dump version 18.3 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: agency_user
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO agency_user;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: agency_user
--

COMMENT ON SCHEMA public IS '';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: ChatMessage; Type: TABLE; Schema: public; Owner: agency_user
--

CREATE TABLE public."ChatMessage" (
    id text NOT NULL,
    "conversationId" text NOT NULL,
    role text NOT NULL,
    content text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ChatMessage" OWNER TO agency_user;

--
-- Name: Conversation; Type: TABLE; Schema: public; Owner: agency_user
--

CREATE TABLE public."Conversation" (
    id text NOT NULL,
    "userId" text NOT NULL,
    title text DEFAULT 'New conversation'::text NOT NULL,
    model text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Conversation" OWNER TO agency_user;

--
-- Name: Instance; Type: TABLE; Schema: public; Owner: agency_user
--

CREATE TABLE public."Instance" (
    id text NOT NULL,
    "projectId" text NOT NULL,
    port integer NOT NULL,
    "lastActive" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Instance" OWNER TO agency_user;

--
-- Name: Invitation; Type: TABLE; Schema: public; Owner: agency_user
--

CREATE TABLE public."Invitation" (
    id text NOT NULL,
    email text NOT NULL,
    token text NOT NULL,
    role text DEFAULT 'user'::text NOT NULL,
    "invitedById" text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "usedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Invitation" OWNER TO agency_user;

--
-- Name: Project; Type: TABLE; Schema: public; Owner: agency_user
--

CREATE TABLE public."Project" (
    id text NOT NULL,
    name text NOT NULL,
    path text NOT NULL,
    "userId" text NOT NULL,
    status text DEFAULT 'stopped'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    description text
);


ALTER TABLE public."Project" OWNER TO agency_user;

--
-- Name: SharedProject; Type: TABLE; Schema: public; Owner: agency_user
--

CREATE TABLE public."SharedProject" (
    id text NOT NULL,
    "projectId" text NOT NULL,
    "userId" text NOT NULL,
    role text DEFAULT 'viewer'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."SharedProject" OWNER TO agency_user;

--
-- Name: Todo; Type: TABLE; Schema: public; Owner: agency_user
--

CREATE TABLE public."Todo" (
    id text NOT NULL,
    "userId" text NOT NULL,
    title text NOT NULL,
    done boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    description text,
    "dueDate" timestamp(3) without time zone,
    priority text DEFAULT 'medium'::text NOT NULL,
    status text DEFAULT 'in_progress'::text NOT NULL
);


ALTER TABLE public."Todo" OWNER TO agency_user;

--
-- Name: UsageLog; Type: TABLE; Schema: public; Owner: agency_user
--

CREATE TABLE public."UsageLog" (
    id text NOT NULL,
    "userId" text NOT NULL,
    action text NOT NULL,
    details text,
    "projectId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."UsageLog" OWNER TO agency_user;

--
-- Name: User; Type: TABLE; Schema: public; Owner: agency_user
--

CREATE TABLE public."User" (
    id text NOT NULL,
    name text,
    email text NOT NULL,
    password text NOT NULL,
    role text DEFAULT 'user'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    language text DEFAULT 'en'::text NOT NULL
);


ALTER TABLE public."User" OWNER TO agency_user;

--
-- Data for Name: ChatMessage; Type: TABLE DATA; Schema: public; Owner: agency_user
--

COPY public."ChatMessage" (id, "conversationId", role, content, "createdAt") FROM stdin;
\.


--
-- Data for Name: Conversation; Type: TABLE DATA; Schema: public; Owner: agency_user
--

COPY public."Conversation" (id, "userId", title, model, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Instance; Type: TABLE DATA; Schema: public; Owner: agency_user
--

COPY public."Instance" (id, "projectId", port, "lastActive") FROM stdin;
\.


--
-- Data for Name: Invitation; Type: TABLE DATA; Schema: public; Owner: agency_user
--

COPY public."Invitation" (id, email, token, role, "invitedById", "expiresAt", "usedAt", "createdAt") FROM stdin;
cmp1zskdq000jbclwgy4m1ynb	invitee-mp1zsk7e-w5ra@example.com	61eb7cc6bfa15a7c5ac30722c48e75bf95779cd65046722f2656f7fb7a52d88d	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:09:14.03	\N	2026-05-12 02:09:14.031
cmp1zw7a1000lbclwzwe7ids7	invitee-mp1zw75e-38n5@example.com	e6de202697ac6180466be35f8cc4dbdacb5d9a51cf25a76b27c7235d368320d1	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:12:03.672	\N	2026-05-12 02:12:03.673
cmp1zymuk000xbclwrhz4ss91	invitee-mp1zymny-51hd@example.com	1924a00f01c032c6ca691033e57dcef1bd991dc440b6a661ed7e0b6b7866e80e	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:13:57.164	\N	2026-05-12 02:13:57.165
cmp1zzu7l0019bclwlj7kf9o8	invitee-mp1zzu2f-989e@example.com	89c808781a3f06e12d8d6f392c8182565f54986a2fe92b1f2f85c9ceab41a2ee	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:14:53.361	\N	2026-05-12 02:14:53.362
cmp20102g001lbclwbsc2leuc	invitee-mp200zx3-7o7m@example.com	70c27afa16d2dc9df5f31f59ab6703c28cd6ec8f03c47d2bf00d42f8be8823ef	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:15:47.607	\N	2026-05-12 02:15:47.608
cmp2017fi001nbclwjmc0b6mg	invitee-mp2017ab-b0nj@example.com	a4a29e499d523de6c21e3edfd09842d4794129327bfcf975a86e9f74616b35a0	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:15:57.149	\N	2026-05-12 02:15:57.15
cmp2026mm001zbclwphfuau34	invitee-mp2026ho-8yo6@example.com	348fcc568e8f98d4d356c5e7d285de6b3fa72d70d9bb6e8d8f08c5ef021775d0	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:16:42.766	\N	2026-05-12 02:16:42.767
cmp2094qp000bbcw9c0liias4	invitee-mp2094jk-dhf5@example.com	aa9e90a26f0e0b3c4adba054735acaac4a66c8ab49d6da8e13d56e4a12ee3e2c	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:06.912	\N	2026-05-12 02:22:06.913
cmp209ank000jbcw90b5aahp9	role-developer-mp209anc-eusc@example.com	7bdef447e77b2f34258991d88e9b84a84dac90d149ad56d4bdb396822f283677	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:14.576	\N	2026-05-12 02:22:14.576
cmp209aoh000lbcw950x14k12	role-qa-mp209anz-qf3i@example.com	f971cdbd42a80e2e4d46e12d37eb660c27503fdd4421174da89ffd04d7edba26	qa	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:14.608	\N	2026-05-12 02:22:14.609
cmp209aor000nbcw9v711ubl9	role-deployer-mp209aok-u6io@example.com	976965e55c29aa5819aedc420355a3dabc17c618f54beb46818679d1a9efe1cd	deployer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:14.619	\N	2026-05-12 02:22:14.619
cmp209ap2000pbcw9kysrgwxa	role-admin-mp209aou-6br8@example.com	6a59c29388bee533b90fcbd5af5afc34382456e2a6f72239ec9726838a9629bd	admin	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:14.63	\N	2026-05-12 02:22:14.63
cmp209tjg0013bcw96gky6mr2	invitee-mp209tev-k2vx@example.com	7893e8b29af1dbe733959a9c97b8b5e857f63fbf6f75874835a8f30cbbb628cb	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:39.05	\N	2026-05-12 02:22:39.051
cmp209z3m001bbcw9mp3w64me	role-developer-mp209z3d-eo53@example.com	f5042c15dc39084637f6e876bc071247e462e69d1a87ca0fc1726bc0c12b1489	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:46.258	\N	2026-05-12 02:22:46.259
cmp209z3z001dbcw9vur0wj4g	role-qa-mp209z3q-0ba1@example.com	beb8f22b50cb3ace9dc1c9a40e7eead421a5eec6147fb1a18296f37956e313f5	qa	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:46.271	\N	2026-05-12 02:22:46.272
cmp209z49001fbcw9f51cta52	role-deployer-mp209z42-9eh1@example.com	01f4680337085e0b9649be33eef14519aca2d465cf185cca6c9b7a8fc8372234	deployer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:46.281	\N	2026-05-12 02:22:46.281
cmp209z4h001hbcw9w021i88j	role-admin-mp209z4c-csw7@example.com	6cb7a7b916358926015e3a06069466017653b2cb31b54b472711f44597d08e41	admin	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:22:46.289	\N	2026-05-12 02:22:46.29
cmp20bpzv0023bcw9mndnkr0q	invitee-mp20bpux-5k8h@example.com	a95918d6d69b1ed4f369deba46956e6209132c337e5884ade01d3152339ed511	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:24:07.771	\N	2026-05-12 02:24:07.772
cmp20bvwy002bbcw9pa3njlpu	role-developer-mp20bvwp-4cmk@example.com	44be54ae6415c8c6c2342306663b6c1a123687e5338fcfc42f19c787a9a6e50f	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:24:15.441	\N	2026-05-12 02:24:15.442
cmp20bvx9002dbcw947reiojj	role-qa-mp20bvx2-x8eh@example.com	24a8dc38a9bb45e62dcb4d3fb5b744545c85a9f04f9394189ddec93b69cbc7d5	qa	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:24:15.452	\N	2026-05-12 02:24:15.453
cmp20bvxi002fbcw9h10t68ot	role-deployer-mp20bvxd-4xk9@example.com	e74cfeb1b5115ae693d5da6c7475822918a5c4cdff97815aacdce202f7d37655	deployer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:24:15.461	\N	2026-05-12 02:24:15.462
cmp20bvxr002hbcw93d1bnsct	role-admin-mp20bvxl-rv4d@example.com	36b48a84814714fbc5f7e6f895f44b669808369b27b614d15ffb21bfd602650f	admin	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:24:15.471	\N	2026-05-12 02:24:15.472
cmp20ygij000bbcdfjj53pwtr	invitee-mp20ygcf-yctn@example.com	c0fdb00259a7d463882fbb88d0d74cd711ef9bd0ecf379f4650ba4e77b7a7ecf	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:41:48.571	\N	2026-05-12 02:41:48.572
cmp20ymgc000jbcdfwlg00b7m	role-developer-mp20ymg3-wfnf@example.com	0d18f9438a714cce0cf07276c06df102c0125065d3b753c9f5eb6a8487864224	developer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:41:56.267	\N	2026-05-12 02:41:56.268
cmp20ymgp000lbcdfys2a4we1	role-qa-mp20ymgg-pgze@example.com	3371f721d6e8d95f0260039443bf9b4db99d816faf3794ae77138d276c7ca578	qa	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:41:56.28	\N	2026-05-12 02:41:56.281
cmp20ymh0000nbcdfjsnqij8d	role-deployer-mp20ymgr-5ixe@example.com	7f36865587f8435362869943740163ef8088f2eeb8fdd7ff62d92d32470ccde6	deployer	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:41:56.292	\N	2026-05-12 02:41:56.292
cmp20ymhb000pbcdfyawcrabt	role-admin-mp20ymh4-27sb@example.com	7d0ef6420bbf7a39f627e313b60e07bead272beab8de8f59269311b74050e63e	admin	cmp1iclhc0000bcx5r0pm3abt	2026-05-19 02:41:56.302	\N	2026-05-12 02:41:56.303
\.


--
-- Data for Name: Project; Type: TABLE DATA; Schema: public; Owner: agency_user
--

COPY public."Project" (id, name, path, "userId", status, "createdAt", "updatedAt", description) FROM stdin;
cmp209b6h000xbcw9wp2z1qt1	ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp	/Users/jorgesaymar/vscode-labs/admin/cmp209b6h000xbcw9wp2z1qt1	cmp1iclhc0000bcx5r0pm3abt	stopped	2026-05-12 02:22:15.258	2026-05-12 02:22:15.262	\N
cmp1n6zo70002bcndzil0104o	Lab-admin-Core	/Users/jorgesaymar/vscode-labs/admin/core	cmp1iclhc0000bcx5r0pm3abt	active	2026-05-11 20:16:32.023	2026-05-11 20:16:32.023	\N
cmp1n6zob0005bcnd2d3vkrea	Lab-qa-Core	/Users/jorgesaymar/vscode-labs/validator/core	cmp1iclhp0005bcx542lvar2z	active	2026-05-11 20:16:32.027	2026-05-11 20:16:32.027	\N
cmp1n6zod0008bcnddhpudbn8	Lab-deployer-Core	/Users/jorgesaymar/vscode-labs/shipyard/core	cmp1iclhs000abcx5xa8l9f5z	active	2026-05-11 20:16:32.03	2026-05-11 20:16:32.03	\N
cmp1n6zog000bbcndjqzlfjn4	Lab-user-Core	/Users/jorgesaymar/vscode-labs/coder/core	cmp1iclhv000fbcx5c34efsco	active	2026-05-11 20:16:32.032	2026-05-11 20:16:32.032	\N
cmp1n88t80001bcy0803ai3aq	verification-test	/Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1iclhc0000bcx5r0pm3abt	stopped	2026-05-11 20:17:30.524	2026-05-11 20:17:30.524	\N
\.


--
-- Data for Name: SharedProject; Type: TABLE DATA; Schema: public; Owner: agency_user
--

COPY public."SharedProject" (id, "projectId", "userId", role, "createdAt") FROM stdin;
\.


--
-- Data for Name: Todo; Type: TABLE DATA; Schema: public; Owner: agency_user
--

COPY public."Todo" (id, "userId", title, done, "createdAt", "updatedAt", description, "dueDate", priority, status) FROM stdin;
cmp1zsg7q000fbclwggk6u33t	cmp1iclhc0000bcx5r0pm3abt	todo-only-title-mp1zsg3m-m0gr	f	2026-05-12 02:09:08.631	2026-05-12 02:09:08.631	\N	\N	medium	in_progress
cmp1zyiyx000tbclwhwjv7dc0	cmp1iclhc0000bcx5r0pm3abt	todo-only-title-mp1zyitz-4i8k	f	2026-05-12 02:13:52.137	2026-05-12 02:13:52.137	\N	\N	medium	in_progress
cmp1zzm6e0015bclwqw73leau	cmp1iclhc0000bcx5r0pm3abt	todo-only-title-mp1zzm26-dpn9	f	2026-05-12 02:14:42.951	2026-05-12 02:14:42.951	\N	\N	medium	in_progress
cmp200vyv001hbclwczy1lhgh	cmp1iclhc0000bcx5r0pm3abt	todo-only-title-mp200vui-tj98	f	2026-05-12 02:15:42.296	2026-05-12 02:15:42.296	\N	\N	medium	in_progress
cmp2022y1001vbclw1s4j3al9	cmp1iclhc0000bcx5r0pm3abt	todo-only-title-mp2022tl-7ey8	f	2026-05-12 02:16:37.994	2026-05-12 02:16:37.994	\N	\N	medium	in_progress
cmp2090gf0007bcw9tl9qu8z7	cmp1iclhc0000bcx5r0pm3abt	todo-only-title-mp2090bx-knrb	f	2026-05-12 02:22:01.359	2026-05-12 02:22:01.359	\N	\N	medium	in_progress
cmp20bmeh001zbcw9dk6chma8	cmp1iclhc0000bcx5r0pm3abt	todo-only-title-mp20bma2-uc1p	f	2026-05-12 02:24:03.114	2026-05-12 02:24:03.114	\N	\N	medium	in_progress
cmp20ycuw0007bcdfnmr7s4vq	cmp1iclhc0000bcx5r0pm3abt	todo-only-title-mp20ycqf-ggac	f	2026-05-12 02:41:43.832	2026-05-12 02:41:43.832	\N	\N	medium	in_progress
\.


--
-- Data for Name: UsageLog; Type: TABLE DATA; Schema: public; Owner: agency_user
--

COPY public."UsageLog" (id, "userId", action, details, "projectId", "createdAt") FROM stdin;
cmp1n88to0003bcy0i8vaoecy	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "verification-test" at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-11 20:17:30.54
cmp1wvqjl0001bcalzdyzefuy	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 00:47:43.137
cmp1ww2if0003bcalro0wo9fl	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 00:47:58.648
cmp1x12za0005bcalvoac0zmc	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 00:51:52.534
cmp1x3e3i0007bcalb7eoxlbe	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for Lab-admin-Core at /Users/jorgesaymar/vscode-labs/admin/core	cmp1n6zo70002bcndzil0104o	2026-05-12 00:53:40.254
cmp1x5pfq000abcalxmg6l8vp	cmp1iclhc0000bcx5r0pm3abt	UPDATE_USER	Updated admin@vscode-lab.com: name, role, language	\N	2026-05-12 00:55:28.262
cmp1xb1lj000cbcal3tf2n3ws	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 00:59:37.303
cmp1xb2kt000ebcaluurv0dkr	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 00:59:38.574
cmp1xb37p000gbcal3q6yyms4	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for Lab-admin-Core at /Users/jorgesaymar/vscode-labs/admin/core	cmp1n6zo70002bcndzil0104o	2026-05-12 00:59:39.397
cmp1xffu2000ibcalx5vvi9hy	cmp1iclhc0000bcx5r0pm3abt	UPDATE_USER	Updated admin@vscode-lab.com: name, role, language	\N	2026-05-12 01:03:02.378
cmp1xikz2000kbcalt2e8iolx	cmp1iclhc0000bcx5r0pm3abt	UPDATE_USER	Updated admin@vscode-lab.com: name, role, language	\N	2026-05-12 01:05:29.006
cmp1xpgs20001bc07ag298twk	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:10:50.163
cmp1xpi0o0003bc072o1m3g3y	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:10:51.768
cmp1xpj7w0005bc07f5ynxlgj	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:10:53.325
cmp1xwf8d0007bc07or49fucq	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:16:14.749
cmp1xwjls0009bc07x5n30xpt	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:16:20.416
cmp1y7tth000bbc07e37f575m	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:25:06.869
cmp1yak3d000dbc07ra8xqy9l	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:27:14.234
cmp1yt9zt000fbc07oh6czms8	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:41:47.609
cmp1yvsp90001bcbl79mw2dnf	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:43:45.165
cmp1yzwgm0001bc4zsrosxm9o	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:46:56.662
cmp1z2r1y0001bchmgqmfxdox	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:49:09.622
cmp1z61f80001bc004l4tdc1p	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:51:43.028
cmp1z9t9y0001bc4d74nkox9i	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for Lab-admin-Core at /Users/jorgesaymar/vscode-labs/admin/core	cmp1n6zo70002bcndzil0104o	2026-05-12 01:54:39.095
cmp1za3bs0005bc4d6pmelxei	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:54:52.12
cmp1zeunn0001bclwjte4vwrm	cmp1iclhc0000bcx5r0pm3abt	UPDATE_USER	Updated validator@vscode-lab.com: role	\N	2026-05-12 01:58:34.163
cmp1zex0f0003bclw72hjtvph	cmp1iclhc0000bcx5r0pm3abt	UPDATE_USER	Updated validator@vscode-lab.com: role	\N	2026-05-12 01:58:37.215
cmp1zfoce0005bclw474fkqie	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 01:59:12.639
cmp1zsbmv000bbclwagjgytvq	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp1zsbho-dv91" at /Users/jorgesaymar/vscode-labs/admin/cmp1zsbml0009bclwugxf5023	\N	2026-05-12 02:09:02.695
cmp1zscgx000dbclwn1kwqjda	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp1zsbho-dv91"	\N	2026-05-12 02:09:03.778
cmp1zyeii000pbclwcno9lnja	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp1zyeco-99ul" at /Users/jorgesaymar/vscode-labs/admin/cmp1zyeia000nbclwjcnsm6jb	\N	2026-05-12 02:13:46.363
cmp1zyfck000rbclwyncuipy0	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp1zyeco-99ul"	\N	2026-05-12 02:13:47.444
cmp1zzhvg0011bclwv36bt9vi	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp1zzhqo-y9j7" at /Users/jorgesaymar/vscode-labs/admin/cmp1zzhva000zbclwnd5qvmrm	\N	2026-05-12 02:14:37.373
cmp1zzipb0013bclw6mxajd14	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp1zzhqo-y9j7"	\N	2026-05-12 02:14:38.447
cmp200rmp001dbclwywr0534e	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp200rhe-1vzb" at /Users/jorgesaymar/vscode-labs/admin/cmp200rmi001bbclwukb77i9o	\N	2026-05-12 02:15:36.673
cmp200sgh001fbclwo09bcy7g	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp200rhe-1vzb"	\N	2026-05-12 02:15:37.745
cmp201yg9001rbclwf46541ub	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp201ybm-7obo" at /Users/jorgesaymar/vscode-labs/admin/cmp201yg1001pbclw2j35ddvt	\N	2026-05-12 02:16:32.17
cmp201za8001tbclwxzs32xgb	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp201ybm-7obo"	\N	2026-05-12 02:16:33.249
cmp208w0e0003bcw9jtd6iiki	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp208vv1-psai" at /Users/jorgesaymar/vscode-labs/admin/cmp208w060001bcw9k7lmyz0p	\N	2026-05-12 02:21:55.599
cmp208wuh0005bcw9l7klh8wc	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp208vv1-psai"	\N	2026-05-12 02:21:56.681
cmp209b5s000tbcw9fky4euhi	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "pppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp" at /Users/jorgesaymar/vscode-labs/admin/cmp209b5m000rbcw9if0gmso5	\N	2026-05-12 02:22:15.233
cmp209b69000vbcw9uiyrepoi	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "pppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp"	\N	2026-05-12 02:22:15.249
cmp209b6n000zbcw9t8f9ovne	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp" at /Users/jorgesaymar/vscode-labs/admin/cmp209b6h000xbcw9wp2z1qt1	cmp209b6h000xbcw9wp2z1qt1	2026-05-12 02:22:15.264
cmp209zl5001lbcw9ij25qg45	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "pppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp" at /Users/jorgesaymar/vscode-labs/admin/cmp209zkz001jbcw9grc5ksmz	\N	2026-05-12 02:22:46.89
cmp209zll001nbcw95oru8w7h	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "pppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp"	\N	2026-05-12 02:22:46.906
cmp20bhyw001vbcw94xv8sdqo	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp20bhtc-ex3t" at /Users/jorgesaymar/vscode-labs/admin/cmp20bhye001tbcw9ws4st64b	\N	2026-05-12 02:23:57.368
cmp20bitj001xbcw953p25642	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp20bhtc-ex3t"	\N	2026-05-12 02:23:58.471
cmp20bweb002lbcw9t5nddtg0	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "len100-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-mp20bwdx-shso" at /Users/jorgesaymar/vscode-labs/admin/cmp20bwe8002jbcw9hcriiuzm	\N	2026-05-12 02:24:16.068
cmp20bweo002nbcw9q4fvwpgk	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "len100-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-mp20bwdx-shso"	\N	2026-05-12 02:24:16.081
cmp20d50s002rbcw9us5va1oq	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for Lab-admin-Core at /Users/jorgesaymar/vscode-labs/admin/core	cmp1n6zo70002bcndzil0104o	2026-05-12 02:25:13.9
cmp209zlx001rbcw94ijzunvk	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp" at /Users/jorgesaymar/vscode-labs/admin/cmp209zlu001pbcw9odwsstd4	\N	2026-05-12 02:22:46.918
cmp20iqar0001bc9h4gfjpnt8	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp"	\N	2026-05-12 02:29:34.755
cmp20kgkq0007bc9hklqpcu8n	cmp1iclhc0000bcx5r0pm3abt	UPDATE_USER	Updated admin@vscode-lab.com: name, role, language	\N	2026-05-12 02:30:55.467
cmp20j0nk0005bc9hoargegk7	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp20j0ho-ygol" at /Users/jorgesaymar/vscode-labs/admin/cmp20j0ne0003bc9ht49bru8c	\N	2026-05-12 02:29:48.177
cmp20kz9l000bbc9hinyxjeh1	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp20kz43-zoym" at /Users/jorgesaymar/vscode-labs/admin/cmp20kz9e0009bc9h5cv3tk5e	\N	2026-05-12 02:31:19.69
cmp20l03e000dbc9hpuh4wkvr	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp20kz43-zoym"	\N	2026-05-12 02:31:20.762
cmp20nfz2000hbc9hd8ducsz6	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp20nftj-32ly" at /Users/jorgesaymar/vscode-labs/admin/cmp20nfyu000fbc9hdwf2nhl9	\N	2026-05-12 02:33:14.655
cmp20ngt3000jbc9hzo0z2zvn	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp20nftj-32ly" (files removed)	\N	2026-05-12 02:33:15.736
cmp20p0ph000lbc9hjlyt2e49	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:34:28.181
cmp20y8i80003bcdfdumtq1ad	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "e2e-project-mp20y8da-l0at" at /Users/jorgesaymar/vscode-labs/admin/cmp20y8i00001bcdfgnhgobsc	\N	2026-05-12 02:41:38.192
cmp20y9ca0005bcdfcfbykhlz	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "e2e-project-mp20y8da-l0at" (files removed)	\N	2026-05-12 02:41:39.274
cmp20ymy0000tbcdfqzjhs2pm	cmp1iclhc0000bcx5r0pm3abt	CREATE_PROJECT	Created project "len100-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-mp20ymxn-k3oo" at /Users/jorgesaymar/vscode-labs/admin/cmp20ymxw000rbcdf53pdx0fn	\N	2026-05-12 02:41:56.905
cmp20ymyi000vbcdfy0zoapq9	cmp1iclhc0000bcx5r0pm3abt	DELETE_PROJECT	Deleted project "len100-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-mp20ymxn-k3oo" (files removed)	\N	2026-05-12 02:41:56.922
cmp20zjtv000zbcdf0zaic5aj	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:42:39.523
cmp2142tc0001bcg1uo1rhzlx	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:46:10.752
cmp214fsn0005bcg1mqexmh5x	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:46:27.576
cmp215csq0009bcg1elxdmxuk	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:47:10.346
cmp215kqq000dbcg1o7nd34sp	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:47:20.642
cmp215ww2000hbcg13abdp2zs	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:47:36.386
cmp218zcn0001bc6gsh73inb6	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:49:59.543
cmp2196no0005bc6gke0x8dz9	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:50:09.012
cmp219j0e0009bc6g9i571ozg	cmp1iclhc0000bcx5r0pm3abt	OPEN_PROJECT	Launched VS Code for verification-test at /Users/jorgesaymar/vscode-labs/admin/verification-test	cmp1n88t80001bcy0803ai3aq	2026-05-12 02:50:25.022
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: agency_user
--

COPY public."User" (id, name, email, password, role, "createdAt", "updatedAt", language) FROM stdin;
cmp1iclhs000abcx5xa8l9f5z	Release Master	shipyard@vscode-lab.com	$2b$10$1X1G/BR/j4d6XGyABF.51OsNV8TGIG4nKm.OwzCs5qti5E3YtdQRe	deployer	2026-05-11 18:00:55.504	2026-05-11 20:16:32.028	en
cmp1iclhv000fbcx5c34efsco	Senior Dev	coder@vscode-lab.com	$2b$10$1X1G/BR/j4d6XGyABF.51OsNV8TGIG4nKm.OwzCs5qti5E3YtdQRe	user	2026-05-11 18:00:55.508	2026-05-11 20:16:32.031	en
cmp1iclhp0005bcx542lvar2z	QA Specialist	validator@vscode-lab.com	$2b$10$1X1G/BR/j4d6XGyABF.51OsNV8TGIG4nKm.OwzCs5qti5E3YtdQRe	developer	2026-05-11 18:00:55.502	2026-05-12 01:58:37.211	en
cmp1iclhc0000bcx5r0pm3abt	José Mañana é-mp20yj18-h7ag	admin@vscode-lab.com	$2b$10$1X1G/BR/j4d6XGyABF.51OsNV8TGIG4nKm.OwzCs5qti5E3YtdQRe	admin	2026-05-11 18:00:55.488	2026-05-12 02:41:51.96	en
\.


--
-- Name: ChatMessage ChatMessage_pkey; Type: CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."ChatMessage"
    ADD CONSTRAINT "ChatMessage_pkey" PRIMARY KEY (id);


--
-- Name: Conversation Conversation_pkey; Type: CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Conversation"
    ADD CONSTRAINT "Conversation_pkey" PRIMARY KEY (id);


--
-- Name: Instance Instance_pkey; Type: CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Instance"
    ADD CONSTRAINT "Instance_pkey" PRIMARY KEY (id);


--
-- Name: Invitation Invitation_pkey; Type: CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Invitation"
    ADD CONSTRAINT "Invitation_pkey" PRIMARY KEY (id);


--
-- Name: Project Project_pkey; Type: CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_pkey" PRIMARY KEY (id);


--
-- Name: SharedProject SharedProject_pkey; Type: CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."SharedProject"
    ADD CONSTRAINT "SharedProject_pkey" PRIMARY KEY (id);


--
-- Name: Todo Todo_pkey; Type: CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Todo"
    ADD CONSTRAINT "Todo_pkey" PRIMARY KEY (id);


--
-- Name: UsageLog UsageLog_pkey; Type: CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."UsageLog"
    ADD CONSTRAINT "UsageLog_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: ChatMessage_conversationId_createdAt_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "ChatMessage_conversationId_createdAt_idx" ON public."ChatMessage" USING btree ("conversationId", "createdAt");


--
-- Name: Conversation_userId_updatedAt_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "Conversation_userId_updatedAt_idx" ON public."Conversation" USING btree ("userId", "updatedAt");


--
-- Name: Instance_lastActive_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "Instance_lastActive_idx" ON public."Instance" USING btree ("lastActive");


--
-- Name: Instance_port_key; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE UNIQUE INDEX "Instance_port_key" ON public."Instance" USING btree (port);


--
-- Name: Instance_projectId_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "Instance_projectId_idx" ON public."Instance" USING btree ("projectId");


--
-- Name: Invitation_email_key; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE UNIQUE INDEX "Invitation_email_key" ON public."Invitation" USING btree (email);


--
-- Name: Invitation_token_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "Invitation_token_idx" ON public."Invitation" USING btree (token);


--
-- Name: Invitation_token_key; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE UNIQUE INDEX "Invitation_token_key" ON public."Invitation" USING btree (token);


--
-- Name: Project_userId_status_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "Project_userId_status_idx" ON public."Project" USING btree ("userId", status);


--
-- Name: SharedProject_projectId_userId_key; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE UNIQUE INDEX "SharedProject_projectId_userId_key" ON public."SharedProject" USING btree ("projectId", "userId");


--
-- Name: SharedProject_userId_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "SharedProject_userId_idx" ON public."SharedProject" USING btree ("userId");


--
-- Name: Todo_userId_status_createdAt_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "Todo_userId_status_createdAt_idx" ON public."Todo" USING btree ("userId", status, "createdAt");


--
-- Name: UsageLog_action_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "UsageLog_action_idx" ON public."UsageLog" USING btree (action);


--
-- Name: UsageLog_userId_createdAt_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "UsageLog_userId_createdAt_idx" ON public."UsageLog" USING btree ("userId", "createdAt");


--
-- Name: User_email_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "User_email_idx" ON public."User" USING btree (email);


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: User_role_idx; Type: INDEX; Schema: public; Owner: agency_user
--

CREATE INDEX "User_role_idx" ON public."User" USING btree (role);


--
-- Name: ChatMessage ChatMessage_conversationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."ChatMessage"
    ADD CONSTRAINT "ChatMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES public."Conversation"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Conversation Conversation_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Conversation"
    ADD CONSTRAINT "Conversation_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Instance Instance_projectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Instance"
    ADD CONSTRAINT "Instance_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public."Project"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Invitation Invitation_invitedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Invitation"
    ADD CONSTRAINT "Invitation_invitedById_fkey" FOREIGN KEY ("invitedById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Project Project_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: SharedProject SharedProject_projectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."SharedProject"
    ADD CONSTRAINT "SharedProject_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public."Project"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: SharedProject SharedProject_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."SharedProject"
    ADD CONSTRAINT "SharedProject_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Todo Todo_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."Todo"
    ADD CONSTRAINT "Todo_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: UsageLog UsageLog_projectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."UsageLog"
    ADD CONSTRAINT "UsageLog_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public."Project"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: UsageLog UsageLog_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agency_user
--

ALTER TABLE ONLY public."UsageLog"
    ADD CONSTRAINT "UsageLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: agency_user
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict Noo5MQoOLGw8e7PJEymIRX3ShNxntXQXjwNrVu6uJJAkzxEqzQz4Naa82cplofz

