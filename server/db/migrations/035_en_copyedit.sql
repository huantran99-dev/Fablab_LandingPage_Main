-- 035: biên tập bản tiếng Anh (2026-12-11). SINH BẰNG MÁY từ bảng sửa ở scratchpad.
--
-- Bản VI là chuẩn; bản EN thống nhất chính tả Anh-Mỹ, thương hiệu "EIU FabLab", cấp học hệ
-- Mỹ (elementary / middle / high school), động từ "Register", và sửa các nhãn lệch nghĩa
-- (bốn nhãn số liệu, mô tả Hero / Khóa học / Thiết bị / Dự án…). Không đụng bản VI.
--
-- Chốt theo TỪNG chuỗi: chỉ ghi khi chuỗi còn nguyên văn cũ — admin đã tự sửa (hoặc đã đổi
-- thứ tự mục, làm chỉ số mảng lệch) thì chuỗi đó được giữ nguyên. Mỗi section bị sửa: `rev`
-- +1 (chỉ dòng `en`). `course_detail`: chỉ dòng 'handwritten' (dòng 'overridden' là bản admin),
-- kèm `content_counter` +1 để `rev` công khai đổi. Chạy lại không đổi gì.

-- activities: 34 chuỗi
UPDATE section
   SET json = json_replace(json_replace(json,
         '$.description', CASE WHEN json_extract(json, '$.description') = 'Competitions, seminars and workshops run by FabLab EIU for students, pupils and the wider community.' THEN 'Competitions, seminars and workshops run by EIU FabLab for university students, school students and the wider community.' ELSE json_extract(json, '$.description') END,
         '$.groups[0].description', CASE WHEN json_extract(json, '$.groups[0].description') = 'Two annual contests run by FabLab EIU, open to university and high-school students across southern Vietnam.' THEN 'Two annual contests run by EIU FabLab, open to university and high-school students across southern Vietnam.' ELSE json_extract(json, '$.groups[0].description') END,
         '$.items[0].description', CASE WHEN json_extract(json, '$.items[0].description') = 'EIU FabLab organizes the Drone Soccer Championship, providing an exciting technology playground that inspires a passion for STEM while fostering creative thinking and teamwork skills among young learners.' THEN 'EIU FabLab hosted the Drone Soccer Championship, an exciting tech arena that sparks a passion for STEM and builds creative thinking and teamwork among young people.' ELSE json_extract(json, '$.items[0].description') END,
         '$.items[0].date', CASE WHEN json_extract(json, '$.items[0].date') = '6 Jun 2026' THEN 'Jun 6, 2026' ELSE json_extract(json, '$.items[0].date') END,
         '$.items[1].title', CASE WHEN json_extract(json, '$.items[1].title') = 'EIU MCR 2026 — Autonomous car programming' THEN 'EIU MCR 2026 — Autonomous race car programming' ELSE json_extract(json, '$.items[1].title') END,
         '$.items[1].description', CASE WHEN json_extract(json, '$.items[1].description') = 'EIU Microcontroller Car Rally, 2026 season: heat 1 on 21 March, heat 2 on 22 March and the grand final on 29 March. Registration runs from 4 January to 28 February 2026.' THEN 'EIU Microcontroller Car Rally, 2026 season: qualifying round 1 on March 21, qualifying round 2 on March 22 and the grand final on March 29. Registration runs from January 4 to February 28, 2026.' ELSE json_extract(json, '$.items[1].description') END,
         '$.items[1].date', CASE WHEN json_extract(json, '$.items[1].date') = '21–29 Mar 2026' THEN 'Mar 21–29, 2026' ELSE json_extract(json, '$.items[1].date') END,
         '$.items[2].title', CASE WHEN json_extract(json, '$.items[2].title') = 'STEM learning experience' THEN 'STEM experiences' ELSE json_extract(json, '$.items[2].title') END,
         '$.items[2].description', CASE WHEN json_extract(json, '$.items[2].description') = 'A series of hands-on STEM activities covering diverse topics, giving students rich knowledge and practical experience.' THEN 'A series of hands-on STEM activities on a wide range of topics, helping students broaden their knowledge and experience.' ELSE json_extract(json, '$.items[2].description') END,
         '$.items[3].date', CASE WHEN json_extract(json, '$.items[3].date') = '21 Oct 2026' THEN 'Oct 21, 2026' ELSE json_extract(json, '$.items[3].date') END,
         '$.items[4].description', CASE WHEN json_extract(json, '$.items[4].description') = 'Make your own Mid-Autumn lantern from wood and acrylic, cut and engraved on the laser cutter. Participants were guided through sketching ideas and choosing a design, assembling it, then decorating and finishing the lantern.' THEN 'A workshop making Mid-Autumn lanterns from wood and acrylic, cut and engraved on the laser cutter. Participants were guided through sketching ideas and choosing a design, assembling it, then decorating and finishing their lantern.' ELSE json_extract(json, '$.items[4].description') END,
         '$.items[4].date', CASE WHEN json_extract(json, '$.items[4].date') = '23 Sep 2026' THEN 'Sep 23, 2026' ELSE json_extract(json, '$.items[4].date') END,
         '$.items[5].title', CASE WHEN json_extract(json, '$.items[5].title') = 'Youthful bouquets' THEN 'Bouquets of youth' ELSE json_extract(json, '$.items[5].title') END,
         '$.items[5].description', CASE WHEN json_extract(json, '$.items[5].description') = 'A DIY workshop making handmade bouquets for loved ones or for yourself. Participants combined small flower stems with hand-modelled characters into a bouquet of their own, with a wish carried in every detail.' THEN 'A DIY workshop making handmade bouquets for loved ones or for yourself. Participants combined small flower stems with hand-modeled characters into a bouquet of their own, with a wish carried in every detail.' ELSE json_extract(json, '$.items[5].description') END,
         '$.items[5].date', CASE WHEN json_extract(json, '$.items[5].date') = '12 Aug 2026' THEN 'Aug 12, 2026' ELSE json_extract(json, '$.items[5].date') END,
         '$.items[6].title', CASE WHEN json_extract(json, '$.items[6].title') = 'Decoden cream-glue decorating' THEN 'Decoden (whipped-cream glue) decorating' ELSE json_extract(json, '$.items[6].title') END,
         '$.items[6].date', CASE WHEN json_extract(json, '$.items[6].date') = '22 Jul 2026' THEN 'Jul 22, 2026' ELSE json_extract(json, '$.items[6].date') END,
         '$.items[6].time', CASE WHEN json_extract(json, '$.items[6].time') = 'Wednesday, morning 9:00–11:00 am, afternoon 2:00–4:00 pm' THEN 'Wednesday, 9:00–11:00 am & 2:00–4:00 pm' ELSE json_extract(json, '$.items[6].time') END,
         '$.items[7].description', CASE WHEN json_extract(json, '$.items[7].description') = 'Part of the DIY craft workshop series. Participants designed and strung beads into a bracelet of their own, free to choose colours and details, and took it home. Each piece is a small gift showing the care and personality of its maker.' THEN 'Part of the DIY craft workshop series. Participants designed and strung beads into a bracelet of their own, free to choose colors and details, and took it home. Each piece is a small gift showing the care and personality of its maker.' ELSE json_extract(json, '$.items[7].description') END,
         '$.items[7].date', CASE WHEN json_extract(json, '$.items[7].date') = '1 Jul 2026' THEN 'Jul 1, 2026' ELSE json_extract(json, '$.items[7].date') END,
         '$.items[8].date', CASE WHEN json_extract(json, '$.items[8].date') = '10 Jun 2026' THEN 'Jun 10, 2026' ELSE json_extract(json, '$.items[8].date') END,
         '$.items[8].time', CASE WHEN json_extract(json, '$.items[8].time') = 'Wednesday, morning 9:00–11:00 am, afternoon 2:00–4:00 pm' THEN 'Wednesday, 9:00–11:00 am & 2:00–4:00 pm' ELSE json_extract(json, '$.items[8].time') END,
         '$.items[9].date', CASE WHEN json_extract(json, '$.items[9].date') = '27 May 2026' THEN 'May 27, 2026' ELSE json_extract(json, '$.items[9].date') END,
         '$.items[9].time', CASE WHEN json_extract(json, '$.items[9].time') = 'Wednesday, session 1 9:00–11:00 am, session 2 2:00–4:00 pm' THEN 'Wednesday, session 1: 9:00–11:00 am, session 2: 2:00–4:00 pm' ELSE json_extract(json, '$.items[9].time') END,
         '$.items[10].description', CASE WHEN json_extract(json, '$.items[10].description') = 'A workshop on managing source code, working in teams and “rescuing code” for course projects. Participants learned Git and GitHub from scratch: the pull → add → commit → push workflow, working with branches (branch, merge) and hands-on teamwork. Many programming enthusiasts took part.' THEN 'A workshop on managing source code, working in teams and “rescuing code” for coursework projects. Participants learned Git and GitHub from scratch: the pull → add → commit → push workflow, branching and merging, and hands-on teamwork. Many programming enthusiasts took part.' ELSE json_extract(json, '$.items[10].description') END,
         '$.items[10].date', CASE WHEN json_extract(json, '$.items[10].date') = '20 May 2026' THEN 'May 20, 2026' ELSE json_extract(json, '$.items[10].date') END,
         '$.items[11].description', CASE WHEN json_extract(json, '$.items[11].description') = 'For engineering-minded students who need mechanical design for course or personal projects. Topics covered mechanical design thinking, technical standards and hands-on design in software, with a sharing session and plenty of focused practice.' THEN 'For engineering-minded students who need to learn mechanical design for course or personal projects. Topics covered mechanical design thinking, technical standards and hands-on design in software, with a sharing session and plenty of focused practice.' ELSE json_extract(json, '$.items[11].description') END,
         '$.items[11].date', CASE WHEN json_extract(json, '$.items[11].date') = '15 Apr 2026' THEN 'Apr 15, 2026' ELSE json_extract(json, '$.items[11].date') END,
         '$.items[12].description', CASE WHEN json_extract(json, '$.items[12].description') = 'A long-running workshop series for students interested in autonomous robots, starting 27 January 2026. Phase 1 builds the foundations: Ubuntu and Linux, core maths, ROS 2 and its key concepts, and ROS 2 programming in simulation before moving to real drones and F1TENTH cars — preparing for the advanced phase 2.' THEN 'A long-running workshop series for students interested in autonomous robots, starting January 27, 2026. Phase 1 builds the foundations: Ubuntu and Linux, core math, ROS 2 and its key concepts, and ROS 2 programming in simulation before moving to real drones and F1TENTH cars — preparing for the advanced phase 2.' ELSE json_extract(json, '$.items[12].description') END,
         '$.items[12].date', CASE WHEN json_extract(json, '$.items[12].date') = '27 Jan 2026' THEN 'Jan 27, 2026' ELSE json_extract(json, '$.items[12].date') END),
         '$.items[12].details', CASE WHEN json_extract(json, '$.items[12].details') = 'Getting started with Ubuntu and the Linux environment.

Core maths review: calculus, linear algebra, probability and statistics.

ROS 2 and its core concepts: Workspace, Package, Node, Topic, Service, Action.

ROS 2 programming in simulation, then connecting to real models such as drones and F1TENTH cars.' THEN 'Getting started with Ubuntu and the Linux environment.

Core math review: calculus, linear algebra, probability and statistics.

ROS 2 and its core concepts: Workspace, Package, Node, Topic, Service, Action.

ROS 2 programming in simulation, then connecting to real models such as drones and F1TENTH cars.' ELSE json_extract(json, '$.items[12].details') END,
         '$.items[13].description', CASE WHEN json_extract(json, '$.items[13].description') = 'For students who love making, engineering and DIY, or who need machines for course and personal projects. Participants learned the procedures and safety rules for working at FabLab and practised hands-on with basic mechanical machines, so they can use them confidently for study, research and building products.' THEN 'For students who love making, engineering and DIY, or who need machines for course and personal projects. Participants learned the procedures and safety rules for working at FabLab and practiced hands-on with basic mechanical machines, so they can use them confidently for study, research and building products.' ELSE json_extract(json, '$.items[13].description') END,
         '$.items[13].date', CASE WHEN json_extract(json, '$.items[13].date') = '14 Jan 2026' THEN 'Jan 14, 2026' ELSE json_extract(json, '$.items[13].date') END,
         '$.items[13].time', CASE WHEN json_extract(json, '$.items[13].time') = 'Wednesday, morning 9:00–11:00 am, afternoon 2:00–4:00 pm' THEN 'Wednesday, 9:00–11:00 am & 2:00–4:00 pm' ELSE json_extract(json, '$.items[13].time') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'activities' AND locale = 'en'
   AND (json_extract(json, '$.description') = 'Competitions, seminars and workshops run by FabLab EIU for students, pupils and the wider community.'
        OR json_extract(json, '$.groups[0].description') = 'Two annual contests run by FabLab EIU, open to university and high-school students across southern Vietnam.'
        OR json_extract(json, '$.items[0].description') = 'EIU FabLab organizes the Drone Soccer Championship, providing an exciting technology playground that inspires a passion for STEM while fostering creative thinking and teamwork skills among young learners.'
        OR json_extract(json, '$.items[0].date') = '6 Jun 2026'
        OR json_extract(json, '$.items[1].title') = 'EIU MCR 2026 — Autonomous car programming'
        OR json_extract(json, '$.items[1].description') = 'EIU Microcontroller Car Rally, 2026 season: heat 1 on 21 March, heat 2 on 22 March and the grand final on 29 March. Registration runs from 4 January to 28 February 2026.'
        OR json_extract(json, '$.items[1].date') = '21–29 Mar 2026'
        OR json_extract(json, '$.items[2].title') = 'STEM learning experience'
        OR json_extract(json, '$.items[2].description') = 'A series of hands-on STEM activities covering diverse topics, giving students rich knowledge and practical experience.'
        OR json_extract(json, '$.items[3].date') = '21 Oct 2026'
        OR json_extract(json, '$.items[4].description') = 'Make your own Mid-Autumn lantern from wood and acrylic, cut and engraved on the laser cutter. Participants were guided through sketching ideas and choosing a design, assembling it, then decorating and finishing the lantern.'
        OR json_extract(json, '$.items[4].date') = '23 Sep 2026'
        OR json_extract(json, '$.items[5].title') = 'Youthful bouquets'
        OR json_extract(json, '$.items[5].description') = 'A DIY workshop making handmade bouquets for loved ones or for yourself. Participants combined small flower stems with hand-modelled characters into a bouquet of their own, with a wish carried in every detail.'
        OR json_extract(json, '$.items[5].date') = '12 Aug 2026'
        OR json_extract(json, '$.items[6].title') = 'Decoden cream-glue decorating'
        OR json_extract(json, '$.items[6].date') = '22 Jul 2026'
        OR json_extract(json, '$.items[6].time') = 'Wednesday, morning 9:00–11:00 am, afternoon 2:00–4:00 pm'
        OR json_extract(json, '$.items[7].description') = 'Part of the DIY craft workshop series. Participants designed and strung beads into a bracelet of their own, free to choose colours and details, and took it home. Each piece is a small gift showing the care and personality of its maker.'
        OR json_extract(json, '$.items[7].date') = '1 Jul 2026'
        OR json_extract(json, '$.items[8].date') = '10 Jun 2026'
        OR json_extract(json, '$.items[8].time') = 'Wednesday, morning 9:00–11:00 am, afternoon 2:00–4:00 pm'
        OR json_extract(json, '$.items[9].date') = '27 May 2026'
        OR json_extract(json, '$.items[9].time') = 'Wednesday, session 1 9:00–11:00 am, session 2 2:00–4:00 pm'
        OR json_extract(json, '$.items[10].description') = 'A workshop on managing source code, working in teams and “rescuing code” for course projects. Participants learned Git and GitHub from scratch: the pull → add → commit → push workflow, working with branches (branch, merge) and hands-on teamwork. Many programming enthusiasts took part.'
        OR json_extract(json, '$.items[10].date') = '20 May 2026'
        OR json_extract(json, '$.items[11].description') = 'For engineering-minded students who need mechanical design for course or personal projects. Topics covered mechanical design thinking, technical standards and hands-on design in software, with a sharing session and plenty of focused practice.'
        OR json_extract(json, '$.items[11].date') = '15 Apr 2026'
        OR json_extract(json, '$.items[12].description') = 'A long-running workshop series for students interested in autonomous robots, starting 27 January 2026. Phase 1 builds the foundations: Ubuntu and Linux, core maths, ROS 2 and its key concepts, and ROS 2 programming in simulation before moving to real drones and F1TENTH cars — preparing for the advanced phase 2.'
        OR json_extract(json, '$.items[12].date') = '27 Jan 2026'
        OR json_extract(json, '$.items[12].details') = 'Getting started with Ubuntu and the Linux environment.

Core maths review: calculus, linear algebra, probability and statistics.

ROS 2 and its core concepts: Workspace, Package, Node, Topic, Service, Action.

ROS 2 programming in simulation, then connecting to real models such as drones and F1TENTH cars.'
        OR json_extract(json, '$.items[13].description') = 'For students who love making, engineering and DIY, or who need machines for course and personal projects. Participants learned the procedures and safety rules for working at FabLab and practised hands-on with basic mechanical machines, so they can use them confidently for study, research and building products.'
        OR json_extract(json, '$.items[13].date') = '14 Jan 2026'
        OR json_extract(json, '$.items[13].time') = 'Wednesday, morning 9:00–11:00 am, afternoon 2:00–4:00 pm');

-- courses: 39 chuỗi
UPDATE section
   SET json = json_replace(json_replace(json,
         '$.description', CASE WHEN json_extract(json, '$.description') = 'From your first lines of code to operating industrial machines — every course begins by getting your hands on the work.' THEN 'A journey of discovery where learners get hands-on, create and build skills through real-world activities.' ELSE json_extract(json, '$.description') END,
         '$.imageAlt', CASE WHEN json_extract(json, '$.imageAlt') = 'Activity at FabLab EIU illustrating the {title} course' THEN 'Activity at EIU FabLab illustrating the {title} course' ELSE json_extract(json, '$.imageAlt') END,
         '$.filters.empty', CASE WHEN json_extract(json, '$.filters.empty') = 'No programme matches this selection.' THEN 'No program matches this selection.' ELSE json_extract(json, '$.filters.empty') END,
         '$.modal.knowledge', CASE WHEN json_extract(json, '$.modal.knowledge') = 'What you will know' THEN 'What you will learn' ELSE json_extract(json, '$.modal.knowledge') END,
         '$.modal.audience', CASE WHEN json_extract(json, '$.modal.audience') = 'Who it is for' THEN 'Who it''s for' ELSE json_extract(json, '$.modal.audience') END,
         '$.modal.register', CASE WHEN json_extract(json, '$.modal.register') = 'Enroll in this course' THEN 'Register for this course' ELSE json_extract(json, '$.modal.register') END,
         '$.groups[0].title', CASE WHEN json_extract(json, '$.groups[0].title') = 'STEM Courses' THEN 'STEM courses' ELSE json_extract(json, '$.groups[0].title') END,
         '$.groups[0].description', CASE WHEN json_extract(json, '$.groups[0].description') = 'Eight-session courses that go deep into one robotics or AIoT topic, for primary, lower and upper secondary students.' THEN 'In-depth STEM programs built on an 8-session pathway, tailored to each age group and ability level from elementary through high school.' ELSE json_extract(json, '$.groups[0].description') END,
         '$.groups[1].title', CASE WHEN json_extract(json, '$.groups[1].title') = 'STEM Experience Programs' THEN 'STEM experience programs' ELSE json_extract(json, '$.groups[1].title') END,
         '$.groups[1].description', CASE WHEN json_extract(json, '$.groups[1].description') = 'Thirty short programmes that dive straight into a single field. Filter by school level and topic to find the right fit fast.' THEN 'More than 30 hands-on STEM topics that help students explore science, engage with technology and practice creativity in every session.' ELSE json_extract(json, '$.groups[1].description') END,
         '$.stages[0].label', CASE WHEN json_extract(json, '$.stages[0].label') = 'Primary school' THEN 'Elementary school' ELSE json_extract(json, '$.stages[0].label') END,
         '$.stages[0].short', CASE WHEN json_extract(json, '$.stages[0].short') = 'Primary' THEN 'Elementary' ELSE json_extract(json, '$.stages[0].short') END,
         '$.stages[1].label', CASE WHEN json_extract(json, '$.stages[1].label') = 'Lower secondary school' THEN 'Middle school' ELSE json_extract(json, '$.stages[1].label') END,
         '$.stages[1].short', CASE WHEN json_extract(json, '$.stages[1].short') = 'Secondary' THEN 'Middle school' ELSE json_extract(json, '$.stages[1].short') END,
         '$.stages[2].label', CASE WHEN json_extract(json, '$.stages[2].label') = 'Upper secondary school' THEN 'High school' ELSE json_extract(json, '$.stages[2].label') END,
         '$.stages[3].label', CASE WHEN json_extract(json, '$.stages[3].label') = 'Primary & lower secondary' THEN 'Elementary & middle school' ELSE json_extract(json, '$.stages[3].label') END,
         '$.stages[3].short', CASE WHEN json_extract(json, '$.stages[3].short') = 'Primary/Secondary' THEN 'Elem./Middle' ELSE json_extract(json, '$.stages[3].short') END,
         '$.topics[0].label', CASE WHEN json_extract(json, '$.topics[0].label') = 'Natural science & life' THEN 'Natural & life sciences' ELSE json_extract(json, '$.topics[0].label') END,
         '$.items[0].description', CASE WHEN json_extract(json, '$.items[0].description') = 'The seasons, weather phenomena and natural disasters, then build a simulation model to understand how to prepare.' THEN 'Explore the seasons, weather and natural disasters, then build a simulation model to learn how to prepare.' ELSE json_extract(json, '$.items[0].description') END,
         '$.items[4].description', CASE WHEN json_extract(json, '$.items[4].description') = 'Refraction and total internal reflection, how light travels through optical fibre, closing with a Morse code challenge.' THEN 'Refraction and total internal reflection, how light travels through optical fiber, closing with a Morse code challenge.' ELSE json_extract(json, '$.items[4].description') END,
         '$.items[7].title', CASE WHEN json_extract(json, '$.items[7].title') = 'Water environment technology' THEN 'Water treatment technology' ELSE json_extract(json, '$.items[7].title') END,
         '$.items[7].description', CASE WHEN json_extract(json, '$.items[7].description') = 'What causes water pollution and how it is treated; measuring pH, disinfecting, decolourising and testing pool water.' THEN 'What causes water pollution and how it is treated; measuring pH, disinfecting, decolorizing and testing pool water.' ELSE json_extract(json, '$.items[7].description') END,
         '$.items[11].description', CASE WHEN json_extract(json, '$.items[11].description') = 'How a robot arm is built and works, with hands-on programming through the "Colour sorting station" game.' THEN 'How a robot arm is built and works, with hands-on programming through the "Color sorting station" game.' ELSE json_extract(json, '$.items[11].description') END,
         '$.items[12].title', CASE WHEN json_extract(json, '$.items[12].title') = 'Biological robots' THEN 'Bio-inspired robots' ELSE json_extract(json, '$.items[12].title') END,
         '$.items[12].description', CASE WHEN json_extract(json, '$.items[12].description') = 'Recognising animal and plant species, assembling and operating a biological robot model, then playing with it.' THEN 'Recognizing animal and plant species, assembling and operating a biological robot model, then playing with it.' ELSE json_extract(json, '$.items[12].description') END,
         '$.items[14].description', CASE WHEN json_extract(json, '$.items[14].description') = 'Reading and analysing technical drawings, projections and conventions; designing, machining and assembling.' THEN 'Reading and analyzing technical drawings, projections and conventions; designing, machining and assembling.' ELSE json_extract(json, '$.items[14].description') END,
         '$.items[19].title', CASE WHEN json_extract(json, '$.items[19].title') = 'Smart water level monitoring' THEN 'Smart water level monitoring & control' ELSE json_extract(json, '$.items[19].title') END,
         '$.items[23].title', CASE WHEN json_extract(json, '$.items[23].title') = 'Computer architecture' THEN 'Inside the computer' ELSE json_extract(json, '$.items[23].title') END,
         '$.items[25].title', CASE WHEN json_extract(json, '$.items[25].title') = 'Blockchain and digital data secrets' THEN 'Blockchain and the secrets of digital data' ELSE json_extract(json, '$.items[25].title') END,
         '$.items[27].description', CASE WHEN json_extract(json, '$.items[27].description') = 'What machine learning is for and how it is categorised, working a pipeline with a convolutional neural network.' THEN 'What machine learning is for and how it is categorized, working a pipeline with a convolutional neural network.' ELSE json_extract(json, '$.items[27].description') END),
         '$.items[28].description', CASE WHEN json_extract(json, '$.items[28].description') = 'Applying Naïve Bayes to historical customer data to predict behaviour, then evaluating the accuracy.' THEN 'Applying Naïve Bayes to historical customer data to predict behavior, then evaluating the accuracy.' ELSE json_extract(json, '$.items[28].description') END,
         '$.items[30].title', CASE WHEN json_extract(json, '$.items[30].title') = 'World of Robots' THEN 'World of robots' ELSE json_extract(json, '$.items[30].title') END,
         '$.items[31].title', CASE WHEN json_extract(json, '$.items[31].title') = 'Robot Car Discovery' THEN 'Robot car discovery' ELSE json_extract(json, '$.items[31].title') END,
         '$.items[31].description', CASE WHEN json_extract(json, '$.items[31].description') = 'Program a robot car in mBlock through sensors, colours, sound and motion, wrapped up with a final project.' THEN 'Program a robot car in mBlock through sensors, colors, sound and motion, wrapped up with a final project.' ELSE json_extract(json, '$.items[31].description') END,
         '$.items[33].title', CASE WHEN json_extract(json, '$.items[33].title') = 'Conquering the 3D World' THEN 'Conquering the 3D world' ELSE json_extract(json, '$.items[33].title') END,
         '$.items[34].title', CASE WHEN json_extract(json, '$.items[34].title') = 'Website Design' THEN 'Website design' ELSE json_extract(json, '$.items[34].title') END,
         '$.items[34].description', CASE WHEN json_extract(json, '$.items[34].description') = 'Interface design in Figma with Gestalt, grids, colour, typography, components, AutoLayout and prototypes, finishing with a landing page.' THEN 'Interface design in Figma with Gestalt, grids, color, typography, components, AutoLayout and prototypes, finishing with a landing page.' ELSE json_extract(json, '$.items[34].description') END,
         '$.items[35].title', CASE WHEN json_extract(json, '$.items[35].title') = 'AI and Data Science' THEN 'AI and data science' ELSE json_extract(json, '$.items[35].title') END,
         '$.items[36].title', CASE WHEN json_extract(json, '$.items[36].title') = 'World of Electronics' THEN 'World of electronics' ELSE json_extract(json, '$.items[36].title') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'courses' AND locale = 'en'
   AND (json_extract(json, '$.description') = 'From your first lines of code to operating industrial machines — every course begins by getting your hands on the work.'
        OR json_extract(json, '$.imageAlt') = 'Activity at FabLab EIU illustrating the {title} course'
        OR json_extract(json, '$.filters.empty') = 'No programme matches this selection.'
        OR json_extract(json, '$.modal.knowledge') = 'What you will know'
        OR json_extract(json, '$.modal.audience') = 'Who it is for'
        OR json_extract(json, '$.modal.register') = 'Enroll in this course'
        OR json_extract(json, '$.groups[0].title') = 'STEM Courses'
        OR json_extract(json, '$.groups[0].description') = 'Eight-session courses that go deep into one robotics or AIoT topic, for primary, lower and upper secondary students.'
        OR json_extract(json, '$.groups[1].title') = 'STEM Experience Programs'
        OR json_extract(json, '$.groups[1].description') = 'Thirty short programmes that dive straight into a single field. Filter by school level and topic to find the right fit fast.'
        OR json_extract(json, '$.stages[0].label') = 'Primary school'
        OR json_extract(json, '$.stages[0].short') = 'Primary'
        OR json_extract(json, '$.stages[1].label') = 'Lower secondary school'
        OR json_extract(json, '$.stages[1].short') = 'Secondary'
        OR json_extract(json, '$.stages[2].label') = 'Upper secondary school'
        OR json_extract(json, '$.stages[3].label') = 'Primary & lower secondary'
        OR json_extract(json, '$.stages[3].short') = 'Primary/Secondary'
        OR json_extract(json, '$.topics[0].label') = 'Natural science & life'
        OR json_extract(json, '$.items[0].description') = 'The seasons, weather phenomena and natural disasters, then build a simulation model to understand how to prepare.'
        OR json_extract(json, '$.items[4].description') = 'Refraction and total internal reflection, how light travels through optical fibre, closing with a Morse code challenge.'
        OR json_extract(json, '$.items[7].title') = 'Water environment technology'
        OR json_extract(json, '$.items[7].description') = 'What causes water pollution and how it is treated; measuring pH, disinfecting, decolourising and testing pool water.'
        OR json_extract(json, '$.items[11].description') = 'How a robot arm is built and works, with hands-on programming through the "Colour sorting station" game.'
        OR json_extract(json, '$.items[12].title') = 'Biological robots'
        OR json_extract(json, '$.items[12].description') = 'Recognising animal and plant species, assembling and operating a biological robot model, then playing with it.'
        OR json_extract(json, '$.items[14].description') = 'Reading and analysing technical drawings, projections and conventions; designing, machining and assembling.'
        OR json_extract(json, '$.items[19].title') = 'Smart water level monitoring'
        OR json_extract(json, '$.items[23].title') = 'Computer architecture'
        OR json_extract(json, '$.items[25].title') = 'Blockchain and digital data secrets'
        OR json_extract(json, '$.items[27].description') = 'What machine learning is for and how it is categorised, working a pipeline with a convolutional neural network.'
        OR json_extract(json, '$.items[28].description') = 'Applying Naïve Bayes to historical customer data to predict behaviour, then evaluating the accuracy.'
        OR json_extract(json, '$.items[30].title') = 'World of Robots'
        OR json_extract(json, '$.items[31].title') = 'Robot Car Discovery'
        OR json_extract(json, '$.items[31].description') = 'Program a robot car in mBlock through sensors, colours, sound and motion, wrapped up with a final project.'
        OR json_extract(json, '$.items[33].title') = 'Conquering the 3D World'
        OR json_extract(json, '$.items[34].title') = 'Website Design'
        OR json_extract(json, '$.items[34].description') = 'Interface design in Figma with Gestalt, grids, colour, typography, components, AutoLayout and prototypes, finishing with a landing page.'
        OR json_extract(json, '$.items[35].title') = 'AI and Data Science'
        OR json_extract(json, '$.items[36].title') = 'World of Electronics');

-- equipment: 18 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.items[0].specs[1].detail', CASE WHEN json_extract(json, '$.items[0].specs[1].detail') = '145x145x185 mm (W – D – H)' THEN '145 × 145 × 185 mm (W × D × H)' ELSE json_extract(json, '$.items[0].specs[1].detail') END,
         '$.items[1].specs[1].detail', CASE WHEN json_extract(json, '$.items[1].specs[1].detail') = '150x150x150 mm (W – D – H)' THEN '150 × 150 × 150 mm (W × D × H)' ELSE json_extract(json, '$.items[1].specs[1].detail') END,
         '$.items[2].specs[1].detail', CASE WHEN json_extract(json, '$.items[2].specs[1].detail') = '240x190x200 mm (W – D – H)' THEN '240 × 190 × 200 mm (W × D × H)' ELSE json_extract(json, '$.items[2].specs[1].detail') END,
         '$.items[3].specs[1].detail', CASE WHEN json_extract(json, '$.items[3].specs[1].detail') = '30x30x30 mm' THEN '30 × 30 × 30 mm' ELSE json_extract(json, '$.items[3].specs[1].detail') END,
         '$.items[3].specs[2].detail', CASE WHEN json_extract(json, '$.items[3].specs[2].detail') = '200x200x200 mm' THEN '200 × 200 × 200 mm' ELSE json_extract(json, '$.items[3].specs[2].detail') END,
         '$.items[4].specs[0].detail', CASE WHEN json_extract(json, '$.items[4].specs[0].detail') = '18″ x 12″ (457 x 305 mm)' THEN '18″ × 12″ (457 × 305 mm)' ELSE json_extract(json, '$.items[4].specs[0].detail') END,
         '$.items[4].specs[4].detail', CASE WHEN json_extract(json, '$.items[4].specs[4].detail') = 'Ethernet T-Base cable or USB' THEN 'Ethernet or USB' ELSE json_extract(json, '$.items[4].specs[4].detail') END,
         '$.items[5].specs[0].detail', CASE WHEN json_extract(json, '$.items[5].specs[0].detail') = '100 x 100 mm' THEN '100 × 100 mm' ELSE json_extract(json, '$.items[5].specs[0].detail') END,
         '$.items[5].specs[1].detail', CASE WHEN json_extract(json, '$.items[5].specs[1].detail') = 'Ethernet T-Base cable or USB' THEN 'Ethernet or USB' ELSE json_extract(json, '$.items[5].specs[1].detail') END,
         '$.items[6].specs[0].detail', CASE WHEN json_extract(json, '$.items[6].specs[0].detail') = '400 x 125 x 780 mm (W – D – H)' THEN '400 × 125 × 780 mm (W × D × H)' ELSE json_extract(json, '$.items[6].specs[0].detail') END,
         '$.items[6].specs[1].detail', CASE WHEN json_extract(json, '$.items[6].specs[1].detail') = '450 x 270 x 60 mm (W – D – H)' THEN '450 × 270 × 60 mm (L × W × H)' ELSE json_extract(json, '$.items[6].specs[1].detail') END,
         '$.items[6].specs[2].label', CASE WHEN json_extract(json, '$.items[6].specs[2].label') = 'Spindle power' THEN 'Motor power' ELSE json_extract(json, '$.items[6].specs[2].label') END,
         '$.items[7].specs[0].detail', CASE WHEN json_extract(json, '$.items[7].specs[0].detail') = '900 x 400 x 300 mm (W – D – H)' THEN '900 × 400 × 300 mm (L × W × H)' ELSE json_extract(json, '$.items[7].specs[0].detail') END,
         '$.items[7].specs[1].detail', CASE WHEN json_extract(json, '$.items[7].specs[1].detail') = '450 x 270 mm (L – D)' THEN '450 × 270 × 60 mm (L × W × H)' ELSE json_extract(json, '$.items[7].specs[1].detail') END,
         '$.items[7].specs[2].label', CASE WHEN json_extract(json, '$.items[7].specs[2].label') = 'Spindle power' THEN 'Motor power' ELSE json_extract(json, '$.items[7].specs[2].label') END,
         '$.items[8].specs[0].detail', CASE WHEN json_extract(json, '$.items[8].specs[0].detail') = '900 x 400 x 300 mm (W – D – H)' THEN '900 × 400 × 300 mm (L × W × H)' ELSE json_extract(json, '$.items[8].specs[0].detail') END,
         '$.items[8].specs[1].detail', CASE WHEN json_extract(json, '$.items[8].specs[1].detail') = '450 x 270 x 60 mm (W – D – H)' THEN '450 × 270 × 60 mm (L × W × H)' ELSE json_extract(json, '$.items[8].specs[1].detail') END,
         '$.items[8].specs[2].label', CASE WHEN json_extract(json, '$.items[8].specs[2].label') = 'Power' THEN 'Motor power' ELSE json_extract(json, '$.items[8].specs[2].label') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'equipment' AND locale = 'en'
   AND (json_extract(json, '$.items[0].specs[1].detail') = '145x145x185 mm (W – D – H)'
        OR json_extract(json, '$.items[1].specs[1].detail') = '150x150x150 mm (W – D – H)'
        OR json_extract(json, '$.items[2].specs[1].detail') = '240x190x200 mm (W – D – H)'
        OR json_extract(json, '$.items[3].specs[1].detail') = '30x30x30 mm'
        OR json_extract(json, '$.items[3].specs[2].detail') = '200x200x200 mm'
        OR json_extract(json, '$.items[4].specs[0].detail') = '18″ x 12″ (457 x 305 mm)'
        OR json_extract(json, '$.items[4].specs[4].detail') = 'Ethernet T-Base cable or USB'
        OR json_extract(json, '$.items[5].specs[0].detail') = '100 x 100 mm'
        OR json_extract(json, '$.items[5].specs[1].detail') = 'Ethernet T-Base cable or USB'
        OR json_extract(json, '$.items[6].specs[0].detail') = '400 x 125 x 780 mm (W – D – H)'
        OR json_extract(json, '$.items[6].specs[1].detail') = '450 x 270 x 60 mm (W – D – H)'
        OR json_extract(json, '$.items[6].specs[2].label') = 'Spindle power'
        OR json_extract(json, '$.items[7].specs[0].detail') = '900 x 400 x 300 mm (W – D – H)'
        OR json_extract(json, '$.items[7].specs[1].detail') = '450 x 270 mm (L – D)'
        OR json_extract(json, '$.items[7].specs[2].label') = 'Spindle power'
        OR json_extract(json, '$.items[8].specs[0].detail') = '900 x 400 x 300 mm (W – D – H)'
        OR json_extract(json, '$.items[8].specs[1].detail') = '450 x 270 x 60 mm (W – D – H)'
        OR json_extract(json, '$.items[8].specs[2].label') = 'Power');

-- facilities: 5 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.eyebrow', CASE WHEN json_extract(json, '$.eyebrow') = 'Facilities' THEN 'Spaces & equipment' ELSE json_extract(json, '$.eyebrow') END,
         '$.description', CASE WHEN json_extract(json, '$.description') = 'Every machine is open to learners and the community, with technicians on hand to guide you.' THEN 'An open making space with a wide range of equipment, where our specialists support you directly as you research and build your products.' ELSE json_extract(json, '$.description') END,
         '$.imageAlt', CASE WHEN json_extract(json, '$.imageAlt') = '{title} in the FabLab EIU workshop' THEN '{title} in the EIU FabLab workshop' ELSE json_extract(json, '$.imageAlt') END,
         '$.items[2].title', CASE WHEN json_extract(json, '$.items[2].title') = 'Workshop' THEN 'Machine shop' ELSE json_extract(json, '$.items[2].title') END,
         '$.items[4].title', CASE WHEN json_extract(json, '$.items[4].title') = 'STEM showcase' THEN 'STEM showcase area' ELSE json_extract(json, '$.items[4].title') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'facilities' AND locale = 'en'
   AND (json_extract(json, '$.eyebrow') = 'Facilities'
        OR json_extract(json, '$.description') = 'Every machine is open to learners and the community, with technicians on hand to guide you.'
        OR json_extract(json, '$.imageAlt') = '{title} in the FabLab EIU workshop'
        OR json_extract(json, '$.items[2].title') = 'Workshop'
        OR json_extract(json, '$.items[4].title') = 'STEM showcase');

-- facilityGallery: 1 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.items[0].caption', CASE WHEN json_extract(json, '$.items[0].caption') = 'Laser cutting corner' THEN 'Laser cutter station' ELSE json_extract(json, '$.items[0].caption') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'facilityGallery' AND locale = 'en'
   AND (json_extract(json, '$.items[0].caption') = 'Laser cutting corner');

-- finalCta: 3 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.description', CASE WHEN json_extract(json, '$.description') = 'Enroll in a course, or simply drop by to see what we are making. The door at FabLab EIU is always open.' THEN 'Register for a course, or simply drop by to see what we are making. The door at EIU FabLab is always open.' ELSE json_extract(json, '$.description') END,
         '$.buttons[0].label', CASE WHEN json_extract(json, '$.buttons[0].label') = 'Enroll in a course' THEN 'Register for a course' ELSE json_extract(json, '$.buttons[0].label') END,
         '$.buttons[1].label', CASE WHEN json_extract(json, '$.buttons[1].label') = 'Become a Member' THEN 'Become a member' ELSE json_extract(json, '$.buttons[1].label') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'finalCta' AND locale = 'en'
   AND (json_extract(json, '$.description') = 'Enroll in a course, or simply drop by to see what we are making. The door at FabLab EIU is always open.'
        OR json_extract(json, '$.buttons[0].label') = 'Enroll in a course'
        OR json_extract(json, '$.buttons[1].label') = 'Become a Member');

-- footer: 4 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.copyright', CASE WHEN json_extract(json, '$.copyright') = 'FabLab EIU. Proudly serving the community.' THEN 'EIU FabLab. Proudly serving the community.' ELSE json_extract(json, '$.copyright') END,
         '$.columns[1].links[0].label', CASE WHEN json_extract(json, '$.columns[1].links[0].label') = 'STEM Courses' THEN 'STEM courses' ELSE json_extract(json, '$.columns[1].links[0].label') END,
         '$.columns[1].links[1].label', CASE WHEN json_extract(json, '$.columns[1].links[1].label') = 'STEM Experience Programs' THEN 'STEM experience programs' ELSE json_extract(json, '$.columns[1].links[1].label') END,
         '$.columns[1].links[3].label', CASE WHEN json_extract(json, '$.columns[1].links[3].label') = 'Research & Startups' THEN 'Research & start-ups' ELSE json_extract(json, '$.columns[1].links[3].label') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'footer' AND locale = 'en'
   AND (json_extract(json, '$.copyright') = 'FabLab EIU. Proudly serving the community.'
        OR json_extract(json, '$.columns[1].links[0].label') = 'STEM Courses'
        OR json_extract(json, '$.columns[1].links[1].label') = 'STEM Experience Programs'
        OR json_extract(json, '$.columns[1].links[3].label') = 'Research & Startups');

-- forms: 3 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.parentNote', CASE WHEN json_extract(json, '$.parentNote') = 'Under 16: a parent or guardian fills in their own name and gives consent on their behalf.' THEN 'Under 16: a parent or guardian enters their own name and gives consent on the participant''s behalf.' ELSE json_extract(json, '$.parentNote') END,
         '$.items[0].description', CASE WHEN json_extract(json, '$.items[0].description') = 'Send EIU FabLab a question or feedback. We will get back to you by the phone number or email you leave.' THEN 'Send EIU FabLab a question or feedback. We will get back to you using the phone number or email you provide.' ELSE json_extract(json, '$.items[0].description') END,
         '$.items[0].privacy', CASE WHEN json_extract(json, '$.items[0].privacy') = 'Your information is used only to get back to you, is managed by EIU FabLab (Eastern International University) and kept for at most 12 months. You can withdraw consent or ask for deletion at {email} (Decree 13/2023/ND-CP).' THEN 'Your information is used only to get back to you. It is managed by EIU FabLab (Eastern International University) and kept for no more than 12 months. You can withdraw consent or request deletion by emailing {email} (Decree No. 13/2023/ND-CP).' ELSE json_extract(json, '$.items[0].privacy') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'forms' AND locale = 'en'
   AND (json_extract(json, '$.parentNote') = 'Under 16: a parent or guardian fills in their own name and gives consent on their behalf.'
        OR json_extract(json, '$.items[0].description') = 'Send EIU FabLab a question or feedback. We will get back to you by the phone number or email you leave.'
        OR json_extract(json, '$.items[0].privacy') = 'Your information is used only to get back to you, is managed by EIU FabLab (Eastern International University) and kept for at most 12 months. You can withdraw consent or ask for deletion at {email} (Decree 13/2023/ND-CP).');

-- hero: 3 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.description', CASE WHEN json_extract(json, '$.description') = 'EIU FabLab is a typical digital fabrication workshop with many advanced technologies, machinery and equipment, dynamic and creative open spaces and diverse activities to serve the community.' THEN 'EIU FabLab is an open, dynamic and creative digital fabrication space that connects knowledge with practice, turning ideas into products through research, technology development and the promotion of STEM education.' ELSE json_extract(json, '$.description') END,
         '$.imageAlt', CASE WHEN json_extract(json, '$.imageAlt') = 'A FabLab EIU instructor helping three children assemble a STEM kit at a workbench.' THEN 'An EIU FabLab instructor helping three children assemble a STEM kit at a workbench.' ELSE json_extract(json, '$.imageAlt') END,
         '$.buttons[1].label', CASE WHEN json_extract(json, '$.buttons[1].label') = 'Visit the lab' THEN 'Explore FabLab' ELSE json_extract(json, '$.buttons[1].label') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'hero' AND locale = 'en'
   AND (json_extract(json, '$.description') = 'EIU FabLab is a typical digital fabrication workshop with many advanced technologies, machinery and equipment, dynamic and creative open spaces and diverse activities to serve the community.'
        OR json_extract(json, '$.imageAlt') = 'A FabLab EIU instructor helping three children assemble a STEM kit at a workbench.'
        OR json_extract(json, '$.buttons[1].label') = 'Visit the lab');

-- nav: 3 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.links[2].children[1].label', CASE WHEN json_extract(json, '$.links[2].children[1].label') = 'STEM Courses' THEN 'STEM courses' ELSE json_extract(json, '$.links[2].children[1].label') END,
         '$.links[2].children[2].label', CASE WHEN json_extract(json, '$.links[2].children[2].label') = 'STEM Experience Programs' THEN 'STEM experience programs' ELSE json_extract(json, '$.links[2].children[2].label') END,
         '$.buttons[0].label', CASE WHEN json_extract(json, '$.buttons[0].label') = 'Enroll now' THEN 'Register now' ELSE json_extract(json, '$.buttons[0].label') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'nav' AND locale = 'en'
   AND (json_extract(json, '$.links[2].children[1].label') = 'STEM Courses'
        OR json_extract(json, '$.links[2].children[2].label') = 'STEM Experience Programs'
        OR json_extract(json, '$.buttons[0].label') = 'Enroll now');

-- partners: 3 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.title', CASE WHEN json_extract(json, '$.title') = 'The organisations behind FabLab EIU' THEN 'Partnering with EIU FabLab' ELSE json_extract(json, '$.title') END,
         '$.description', CASE WHEN json_extract(json, '$.description') = 'The institutions and schools cooperate with EIU FabLab to bring technology closer to the community.' THEN 'Organizations and schools working with EIU FabLab to bring technology closer to the community.' ELSE json_extract(json, '$.description') END,
         '$.items[0].name', CASE WHEN json_extract(json, '$.items[0].name') = 'Trường Đại học Quốc tế Miền Đông' THEN 'Eastern International University' ELSE json_extract(json, '$.items[0].name') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'partners' AND locale = 'en'
   AND (json_extract(json, '$.title') = 'The organisations behind FabLab EIU'
        OR json_extract(json, '$.description') = 'The institutions and schools cooperate with EIU FabLab to bring technology closer to the community.'
        OR json_extract(json, '$.items[0].name') = 'Trường Đại học Quốc tế Miền Đông');

-- pillars: 3 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.values[5].description', CASE WHEN json_extract(json, '$.values[5].description') = 'What EIU FabLab aims for: boosting creativity, development and positive values in the community.' THEN 'What EIU FabLab strives for: fueling innovation and creativity in the community to create positive value for society.' ELSE json_extract(json, '$.values[5].description') END,
         '$.items[2].description', CASE WHEN json_extract(json, '$.items[2].description') = 'Drive the commercialisation of products built from successful pilot projects.' THEN 'Drive the commercialization of products built from successful pilot projects.' ELSE json_extract(json, '$.items[2].description') END,
         '$.visionHighlights[2].label', CASE WHEN json_extract(json, '$.visionHighlights[2].label') = 'Turning ideas into reality and start-ups' THEN 'Turning ideas into reality, fostering start-ups' ELSE json_extract(json, '$.visionHighlights[2].label') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'pillars' AND locale = 'en'
   AND (json_extract(json, '$.values[5].description') = 'What EIU FabLab aims for: boosting creativity, development and positive values in the community.'
        OR json_extract(json, '$.items[2].description') = 'Drive the commercialisation of products built from successful pilot projects.'
        OR json_extract(json, '$.visionHighlights[2].label') = 'Turning ideas into reality and start-ups');

-- projects: 7 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.title', CASE WHEN json_extract(json, '$.title') = 'FabLab Research Products' THEN 'Research products from EIU FabLab' ELSE json_extract(json, '$.title') END,
         '$.description', CASE WHEN json_extract(json, '$.description') = 'Models and products designed and built at FabLab EIU — from STEM teaching kits to robots and medical models.' THEN 'Research projects, models and technology products designed, built and developed at EIU FabLab.' ELSE json_extract(json, '$.description') END,
         '$.items[0].title', CASE WHEN json_extract(json, '$.items[0].title') = 'EIU – MCR racing car' THEN 'MCR race car – EIU' ELSE json_extract(json, '$.items[0].title') END,
         '$.items[0].description', CASE WHEN json_extract(json, '$.items[0].description') = 'Racing car models help students improve their specialised knowledge.' THEN 'The MCR race car model helps students deepen their specialized knowledge through hands-on building.' ELSE json_extract(json, '$.items[0].description') END,
         '$.items[1].title', CASE WHEN json_extract(json, '$.items[1].title') = 'The delivery robot' THEN 'Delivery robot' ELSE json_extract(json, '$.items[1].title') END,
         '$.items[1].description', CASE WHEN json_extract(json, '$.items[1].description') = 'The delivery robot is integrated with an intuitive control screen, allowing users to select a destination on the map and send movement requests. The system enables the robot to self-localize, navigate, and move to designated locations to execute delivery tasks' THEN 'The delivery robot features an intuitive control screen that lets users pick a destination on a map and send it on its way. It localizes itself, navigates and travels to designated points to complete deliveries.' ELSE json_extract(json, '$.items[1].description') END,
         '$.items[2].description', CASE WHEN json_extract(json, '$.items[2].description') = 'STEM Platform is an educational STEM platform developed by EIU FabLab. Integrating interactive simulations and Augmented Reality (AR) technology, it provides an environment for learners to explore, program, and test engineering models across fields such as electronics, robotics, drones, and automation.' THEN 'STEM Platform is an educational STEM platform developed by EIU FabLab. Integrating interactive simulations and augmented reality (AR) technology, it provides an environment for learners to explore, program, and test engineering models across fields such as electronics, robotics, drones, and automation.' ELSE json_extract(json, '$.items[2].description') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'projects' AND locale = 'en'
   AND (json_extract(json, '$.title') = 'FabLab Research Products'
        OR json_extract(json, '$.description') = 'Models and products designed and built at FabLab EIU — from STEM teaching kits to robots and medical models.'
        OR json_extract(json, '$.items[0].title') = 'EIU – MCR racing car'
        OR json_extract(json, '$.items[0].description') = 'Racing car models help students improve their specialised knowledge.'
        OR json_extract(json, '$.items[1].title') = 'The delivery robot'
        OR json_extract(json, '$.items[1].description') = 'The delivery robot is integrated with an intuitive control screen, allowing users to select a destination on the map and send movement requests. The system enables the robot to self-localize, navigate, and move to designated locations to execute delivery tasks'
        OR json_extract(json, '$.items[2].description') = 'STEM Platform is an educational STEM platform developed by EIU FabLab. Integrating interactive simulations and Augmented Reality (AR) technology, it provides an environment for learners to explore, program, and test engineering models across fields such as electronics, robotics, drones, and automation.');

-- register: 17 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.studentHeading', CASE WHEN json_extract(json, '$.studentHeading') = 'Student' THEN 'Student details' ELSE json_extract(json, '$.studentHeading') END,
         '$.parentHeading', CASE WHEN json_extract(json, '$.parentHeading') = 'Parent or guardian' THEN 'Parent/guardian details' ELSE json_extract(json, '$.parentHeading') END,
         '$.parentName', CASE WHEN json_extract(json, '$.parentName') = 'Parent full name' THEN 'Parent or guardian full name' ELSE json_extract(json, '$.parentName') END,
         '$.privacy', CASE WHEN json_extract(json, '$.privacy') = 'Your information is used only for course advice and class placement, is managed by EIU FabLab (Eastern International University) and kept for at most 12 months. You can withdraw consent or ask for deletion at {email} (Decree 13/2023/ND-CP).' THEN 'Your information is used only for course advice and class placement. It is managed by EIU FabLab (Eastern International University) and kept for no more than 12 months. You can withdraw consent or request deletion by emailing {email} (Decree No. 13/2023/ND-CP).' ELSE json_extract(json, '$.privacy') END,
         '$.submit', CASE WHEN json_extract(json, '$.submit') = 'Send registration' THEN 'Submit registration' ELSE json_extract(json, '$.submit') END,
         '$.errorSummary', CASE WHEN json_extract(json, '$.errorSummary') = 'Please check {count} fields below.' THEN 'Please review the fields below ({count}).' ELSE json_extract(json, '$.errorSummary') END,
         '$.errors.network', CASE WHEN json_extract(json, '$.errors.network') = 'Could not send. Please try again or call {phone}.' THEN 'We couldn''t send your registration. Please try again or call {phone}.' ELSE json_extract(json, '$.errors.network') END,
         '$.errors.role', CASE WHEN json_extract(json, '$.errors.role') = 'Please choose one.' THEN 'Please choose an option.' ELSE json_extract(json, '$.errors.role') END,
         '$.tabs.member', CASE WHEN json_extract(json, '$.tabs.member') = 'FabLab membership' THEN 'Membership' ELSE json_extract(json, '$.tabs.member') END,
         '$.tabs.course', CASE WHEN json_extract(json, '$.tabs.course') = 'Courses' THEN 'Course' ELSE json_extract(json, '$.tabs.course') END,
         '$.member.organization', CASE WHEN json_extract(json, '$.member.organization') = 'School or organisation' THEN 'School or organization' ELSE json_extract(json, '$.member.organization') END,
         '$.member.privacy', CASE WHEN json_extract(json, '$.member.privacy') = 'Your information is used only for contacting you and managing membership, is managed by EIU FabLab (Eastern International University) and kept for at most 12 months. You can withdraw consent or ask for deletion at {email} (Decree 13/2023/ND-CP).' THEN 'Your information is used only to contact you and manage membership. It is managed by EIU FabLab (Eastern International University) and kept for no more than 12 months. You can withdraw consent or request deletion by emailing {email} (Decree No. 13/2023/ND-CP).' ELSE json_extract(json, '$.member.privacy') END,
         '$.event.heading', CASE WHEN json_extract(json, '$.event.heading') = 'Participant' THEN 'Participant details' ELSE json_extract(json, '$.event.heading') END,
         '$.event.organization', CASE WHEN json_extract(json, '$.event.organization') = 'School or organisation' THEN 'School or organization' ELSE json_extract(json, '$.event.organization') END,
         '$.event.parentNote', CASE WHEN json_extract(json, '$.event.parentNote') = 'Participants under 16: a parent or guardian fills in their own name and phone number and gives consent on their behalf.' THEN 'Participants under 16: a parent or guardian enters their own name and phone number and gives consent on the participant''s behalf.' ELSE json_extract(json, '$.event.parentNote') END,
         '$.event.consent', CASE WHEN json_extract(json, '$.event.consent') = 'I am the participant and aged 16 or over, or the parent / guardian of the participant, and I agree that EIU FabLab may process the information above to contact me about the event.' THEN 'I am the participant and am 16 or older, or I am the participant''s parent or guardian, and I agree that EIU FabLab may process the information above to contact me about the event.' ELSE json_extract(json, '$.event.consent') END,
         '$.event.privacy', CASE WHEN json_extract(json, '$.event.privacy') = 'Your information is used only for contacting you and running the event, is managed by EIU FabLab (Eastern International University) and kept for at most 12 months. You can withdraw consent or ask for deletion at {email} (Decree 13/2023/ND-CP).' THEN 'Your information is used only to contact you and run the event. It is managed by EIU FabLab (Eastern International University) and kept for no more than 12 months. You can withdraw consent or request deletion by emailing {email} (Decree No. 13/2023/ND-CP).' ELSE json_extract(json, '$.event.privacy') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'register' AND locale = 'en'
   AND (json_extract(json, '$.studentHeading') = 'Student'
        OR json_extract(json, '$.parentHeading') = 'Parent or guardian'
        OR json_extract(json, '$.parentName') = 'Parent full name'
        OR json_extract(json, '$.privacy') = 'Your information is used only for course advice and class placement, is managed by EIU FabLab (Eastern International University) and kept for at most 12 months. You can withdraw consent or ask for deletion at {email} (Decree 13/2023/ND-CP).'
        OR json_extract(json, '$.submit') = 'Send registration'
        OR json_extract(json, '$.errorSummary') = 'Please check {count} fields below.'
        OR json_extract(json, '$.errors.network') = 'Could not send. Please try again or call {phone}.'
        OR json_extract(json, '$.errors.role') = 'Please choose one.'
        OR json_extract(json, '$.tabs.member') = 'FabLab membership'
        OR json_extract(json, '$.tabs.course') = 'Courses'
        OR json_extract(json, '$.member.organization') = 'School or organisation'
        OR json_extract(json, '$.member.privacy') = 'Your information is used only for contacting you and managing membership, is managed by EIU FabLab (Eastern International University) and kept for at most 12 months. You can withdraw consent or ask for deletion at {email} (Decree 13/2023/ND-CP).'
        OR json_extract(json, '$.event.heading') = 'Participant'
        OR json_extract(json, '$.event.organization') = 'School or organisation'
        OR json_extract(json, '$.event.parentNote') = 'Participants under 16: a parent or guardian fills in their own name and phone number and gives consent on their behalf.'
        OR json_extract(json, '$.event.consent') = 'I am the participant and aged 16 or over, or the parent / guardian of the participant, and I agree that EIU FabLab may process the information above to contact me about the event.'
        OR json_extract(json, '$.event.privacy') = 'Your information is used only for contacting you and running the event, is managed by EIU FabLab (Eastern International University) and kept for at most 12 months. You can withdraw consent or ask for deletion at {email} (Decree 13/2023/ND-CP).');

-- seasonal: 5 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.items[0].title', CASE WHEN json_extract(json, '$.items[0].title') = 'Happy Lunar New Year 2027' THEN 'Happy Lunar New Year 2027 – Year of the Goat' ELSE json_extract(json, '$.items[0].title') END,
         '$.items[1].body', CASE WHEN json_extract(json, '$.items[1].body') = 'Wishing every child a happy moon festival. Explore our hands-on STEM programmes for school students.' THEN 'Wishing every child a happy Mid-Autumn Festival. Explore our hands-on STEM programs for school students.' ELSE json_extract(json, '$.items[1].body') END,
         '$.items[1].ctaLabel', CASE WHEN json_extract(json, '$.items[1].ctaLabel') = 'See programmes' THEN 'See programs' ELSE json_extract(json, '$.items[1].ctaLabel') END,
         '$.items[3].body', CASE WHEN json_extract(json, '$.items[3].body') = 'EIU FabLab wishes you a fun Halloween. Explore our hands-on STEM programmes and make something of your very own.' THEN 'EIU FabLab wishes you a fun Halloween. Explore our hands-on STEM programs and make something of your very own.' ELSE json_extract(json, '$.items[3].body') END,
         '$.items[3].ctaLabel', CASE WHEN json_extract(json, '$.items[3].ctaLabel') = 'See programmes' THEN 'See programs' ELSE json_extract(json, '$.items[3].ctaLabel') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'seasonal' AND locale = 'en'
   AND (json_extract(json, '$.items[0].title') = 'Happy Lunar New Year 2027'
        OR json_extract(json, '$.items[1].body') = 'Wishing every child a happy moon festival. Explore our hands-on STEM programmes for school students.'
        OR json_extract(json, '$.items[1].ctaLabel') = 'See programmes'
        OR json_extract(json, '$.items[3].body') = 'EIU FabLab wishes you a fun Halloween. Explore our hands-on STEM programmes and make something of your very own.'
        OR json_extract(json, '$.items[3].ctaLabel') = 'See programmes');

-- stats: 4 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.items[0].label', CASE WHEN json_extract(json, '$.items[0].label') = 'Student visits' THEN 'Students visited' ELSE json_extract(json, '$.items[0].label') END,
         '$.items[1].label', CASE WHEN json_extract(json, '$.items[1].label') = 'STEM courses' THEN 'STEM experience topics' ELSE json_extract(json, '$.items[1].label') END,
         '$.items[2].label', CASE WHEN json_extract(json, '$.items[2].label') = 'Learners trained' THEN 'Students in our classes' ELSE json_extract(json, '$.items[2].label') END,
         '$.items[3].label', CASE WHEN json_extract(json, '$.items[3].label') = 'Community projects' THEN 'Partners' ELSE json_extract(json, '$.items[3].label') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'stats' AND locale = 'en'
   AND (json_extract(json, '$.items[0].label') = 'Student visits'
        OR json_extract(json, '$.items[1].label') = 'STEM courses'
        OR json_extract(json, '$.items[2].label') = 'Learners trained'
        OR json_extract(json, '$.items[3].label') = 'Community projects');

-- team: 11 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.title', CASE WHEN json_extract(json, '$.title') = 'Our Team' THEN 'Our team' ELSE json_extract(json, '$.title') END,
         '$.members[6].education', CASE WHEN json_extract(json, '$.members[6].education') = 'BSc in Electrical & Electronics' THEN 'BSc in Electrical and Electronic Engineering' ELSE json_extract(json, '$.members[6].education') END,
         '$.members[7].education', CASE WHEN json_extract(json, '$.members[7].education') = 'BSc in Physics' THEN 'BSc in Nuclear Physics' ELSE json_extract(json, '$.members[7].education') END,
         '$.members[13].education', CASE WHEN json_extract(json, '$.members[13].education') = 'BEng in Electrical & Electronics' THEN 'BEng in Electrical and Electronic Engineering' ELSE json_extract(json, '$.members[13].education') END,
         '$.members[15].role', CASE WHEN json_extract(json, '$.members[15].role') = 'Executive' THEN 'STEM Specialist' ELSE json_extract(json, '$.members[15].role') END,
         '$.members[15].education', CASE WHEN json_extract(json, '$.members[15].education') = 'BSc in Physics' THEN 'BSc in Nuclear Engineering' ELSE json_extract(json, '$.members[15].education') END,
         '$.members[16].education', CASE WHEN json_extract(json, '$.members[16].education') = 'Software Engineer Student' THEN 'Software Engineering student' ELSE json_extract(json, '$.members[16].education') END,
         '$.members[17].education', CASE WHEN json_extract(json, '$.members[17].education') = 'Electrical Engineering Student' THEN 'Electrical Engineering student' ELSE json_extract(json, '$.members[17].education') END,
         '$.members[18].education', CASE WHEN json_extract(json, '$.members[18].education') = 'Student of Control and Automation Engineering' THEN 'Control and Automation Engineering student' ELSE json_extract(json, '$.members[18].education') END,
         '$.previous', CASE WHEN json_extract(json, '$.previous') = 'Previous team members' THEN 'Previous team member' ELSE json_extract(json, '$.previous') END,
         '$.next', CASE WHEN json_extract(json, '$.next') = 'Next team members' THEN 'Next team member' ELSE json_extract(json, '$.next') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'team' AND locale = 'en'
   AND (json_extract(json, '$.title') = 'Our Team'
        OR json_extract(json, '$.members[6].education') = 'BSc in Electrical & Electronics'
        OR json_extract(json, '$.members[7].education') = 'BSc in Physics'
        OR json_extract(json, '$.members[13].education') = 'BEng in Electrical & Electronics'
        OR json_extract(json, '$.members[15].role') = 'Executive'
        OR json_extract(json, '$.members[15].education') = 'BSc in Physics'
        OR json_extract(json, '$.members[16].education') = 'Software Engineer Student'
        OR json_extract(json, '$.members[17].education') = 'Electrical Engineering Student'
        OR json_extract(json, '$.members[18].education') = 'Student of Control and Automation Engineering'
        OR json_extract(json, '$.previous') = 'Previous team members'
        OR json_extract(json, '$.next') = 'Next team members');

-- testimonials: 2 chuỗi
UPDATE section
   SET json = json_replace(json,
         '$.title', CASE WHEN json_extract(json, '$.title') = 'What learners say about FabLab EIU' THEN 'What learners say about EIU FabLab' ELSE json_extract(json, '$.title') END,
         '$.items[0].role', CASE WHEN json_extract(json, '$.items[0].role') = 'CNC Machining course' THEN 'CNC Machining course student' ELSE json_extract(json, '$.items[0].role') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'testimonials' AND locale = 'en'
   AND (json_extract(json, '$.title') = 'What learners say about FabLab EIU'
        OR json_extract(json, '$.items[0].role') = 'CNC Machining course');

-- course_detail: 21 chuỗi ở 17 khóa. Bộ đếm tăng TRƯỚC, khi còn chuỗi cũ.
UPDATE content_counter SET value = value + 1
 WHERE id = 1 AND EXISTS (
   SELECT 1 FROM course_detail
    WHERE locale = 'en' AND source = 'handwritten'
      AND ((course_id = 'ai-khoa-hoc-du-lieu' AND (json_extract(json, '$.audience') = 'upper secondary students'))
        OR (course_id = 'am-thanh' AND (json_extract(json, '$.curriculum[3]') = 'Practise transmitting sound through an interactive game.'))
        OR (course_id = 'canh-tay-robot' AND (json_extract(json, '$.curriculum[2]') = 'Practise programming a robot arm.'
        OR json_extract(json, '$.curriculum[3]') = 'Take on the "Colour sorting station" game challenge.'))
        OR (course_id = 'cap-quang' AND (json_extract(json, '$.curriculum[1]') = 'Explore how light travels through an optical fibre.'))
        OR (course_id = 'drone' AND (json_extract(json, '$.curriculum[2]') = 'Practise programming a drone to fly.'))
        OR (course_id = 'lap-trinh-ai' AND (json_extract(json, '$.audience') = 'primary and lower secondary students'))
        OR (course_id = 'moi-truong-nuoc' AND (json_extract(json, '$.curriculum[2]') = 'Run experiments: measuring pH, disinfecting and decolourising water, testing pool water.'))
        OR (course_id = 'nganh-nhua' AND (json_extract(json, '$.curriculum[2]') = 'Explore the difference between synthesising and processing polymers.'))
        OR (course_id = 'robot-sinh-hoc' AND (json_extract(json, '$.curriculum[0]') = 'Learn to recognise different animal and plant species.'))
        OR (course_id = 'the-gioi-3d' AND (json_extract(json, '$.audience') = 'primary and lower secondary students'))
        OR (course_id = 'the-gioi-dien-tu' AND (json_extract(json, '$.audience') = 'upper secondary students'))
        OR (course_id = 'the-gioi-robot' AND (json_extract(json, '$.audience') = 'primary and lower secondary students'))
        OR (course_id = 'thi-giac-may-tinh' AND (json_extract(json, '$.curriculum[1]') = 'Explore what machine learning is for and how it is categorised in practice.'))
        OR (course_id = 'thiet-ke-co-khi' AND (json_extract(json, '$.curriculum[1]') = 'Explore how to read and analyse a technical drawing.'))
        OR (course_id = 'website-chuyen-sau' AND (json_extract(json, '$.audience') = 'upper secondary students'
        OR json_extract(json, '$.curriculum[2]') = 'Session 3 – Colour wizardry'))
        OR (course_id = 'xac-suat-hoc-may' AND (json_extract(json, '$.curriculum[1]') = 'Collect and analyse historical customer data.'
        OR json_extract(json, '$.curriculum[2]') = 'Apply the Naïve Bayes algorithm to predict customer behaviour from that data.'))
        OR (course_id = 'xe-robot-chuyen-sau' AND (json_extract(json, '$.audience') = 'primary and lower secondary students'
        OR json_extract(json, '$.curriculum[3]') = 'Session 4 – A world of colours'))));

UPDATE course_detail
   SET json = json_replace(json,
         '$.audience', CASE WHEN json_extract(json, '$.audience') = 'upper secondary students' THEN 'high school students' ELSE json_extract(json, '$.audience') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'ai-khoa-hoc-du-lieu'
   AND (json_extract(json, '$.audience') = 'upper secondary students');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[3]', CASE WHEN json_extract(json, '$.curriculum[3]') = 'Practise transmitting sound through an interactive game.' THEN 'Practice transmitting sound through an interactive game.' ELSE json_extract(json, '$.curriculum[3]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'am-thanh'
   AND (json_extract(json, '$.curriculum[3]') = 'Practise transmitting sound through an interactive game.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[2]', CASE WHEN json_extract(json, '$.curriculum[2]') = 'Practise programming a robot arm.' THEN 'Practice programming a robot arm.' ELSE json_extract(json, '$.curriculum[2]') END,
         '$.curriculum[3]', CASE WHEN json_extract(json, '$.curriculum[3]') = 'Take on the "Colour sorting station" game challenge.' THEN 'Take on the "Color sorting station" game challenge.' ELSE json_extract(json, '$.curriculum[3]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'canh-tay-robot'
   AND (json_extract(json, '$.curriculum[2]') = 'Practise programming a robot arm.'
        OR json_extract(json, '$.curriculum[3]') = 'Take on the "Colour sorting station" game challenge.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[1]', CASE WHEN json_extract(json, '$.curriculum[1]') = 'Explore how light travels through an optical fibre.' THEN 'Explore how light travels through an optical fiber.' ELSE json_extract(json, '$.curriculum[1]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'cap-quang'
   AND (json_extract(json, '$.curriculum[1]') = 'Explore how light travels through an optical fibre.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[2]', CASE WHEN json_extract(json, '$.curriculum[2]') = 'Practise programming a drone to fly.' THEN 'Practice programming a drone to fly.' ELSE json_extract(json, '$.curriculum[2]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'drone'
   AND (json_extract(json, '$.curriculum[2]') = 'Practise programming a drone to fly.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.audience', CASE WHEN json_extract(json, '$.audience') = 'primary and lower secondary students' THEN 'elementary and middle school students' ELSE json_extract(json, '$.audience') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'lap-trinh-ai'
   AND (json_extract(json, '$.audience') = 'primary and lower secondary students');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[2]', CASE WHEN json_extract(json, '$.curriculum[2]') = 'Run experiments: measuring pH, disinfecting and decolourising water, testing pool water.' THEN 'Run experiments: measuring pH, disinfecting and decolorizing water, testing pool water.' ELSE json_extract(json, '$.curriculum[2]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'moi-truong-nuoc'
   AND (json_extract(json, '$.curriculum[2]') = 'Run experiments: measuring pH, disinfecting and decolourising water, testing pool water.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[2]', CASE WHEN json_extract(json, '$.curriculum[2]') = 'Explore the difference between synthesising and processing polymers.' THEN 'Explore the difference between synthesizing and processing polymers.' ELSE json_extract(json, '$.curriculum[2]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'nganh-nhua'
   AND (json_extract(json, '$.curriculum[2]') = 'Explore the difference between synthesising and processing polymers.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[0]', CASE WHEN json_extract(json, '$.curriculum[0]') = 'Learn to recognise different animal and plant species.' THEN 'Learn to recognize different animal and plant species.' ELSE json_extract(json, '$.curriculum[0]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'robot-sinh-hoc'
   AND (json_extract(json, '$.curriculum[0]') = 'Learn to recognise different animal and plant species.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.audience', CASE WHEN json_extract(json, '$.audience') = 'primary and lower secondary students' THEN 'elementary and middle school students' ELSE json_extract(json, '$.audience') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'the-gioi-3d'
   AND (json_extract(json, '$.audience') = 'primary and lower secondary students');

UPDATE course_detail
   SET json = json_replace(json,
         '$.audience', CASE WHEN json_extract(json, '$.audience') = 'upper secondary students' THEN 'high school students' ELSE json_extract(json, '$.audience') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'the-gioi-dien-tu'
   AND (json_extract(json, '$.audience') = 'upper secondary students');

UPDATE course_detail
   SET json = json_replace(json,
         '$.audience', CASE WHEN json_extract(json, '$.audience') = 'primary and lower secondary students' THEN 'elementary and middle school students' ELSE json_extract(json, '$.audience') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'the-gioi-robot'
   AND (json_extract(json, '$.audience') = 'primary and lower secondary students');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[1]', CASE WHEN json_extract(json, '$.curriculum[1]') = 'Explore what machine learning is for and how it is categorised in practice.' THEN 'Explore what machine learning is for and how it is categorized in practice.' ELSE json_extract(json, '$.curriculum[1]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'thi-giac-may-tinh'
   AND (json_extract(json, '$.curriculum[1]') = 'Explore what machine learning is for and how it is categorised in practice.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[1]', CASE WHEN json_extract(json, '$.curriculum[1]') = 'Explore how to read and analyse a technical drawing.' THEN 'Explore how to read and analyze a technical drawing.' ELSE json_extract(json, '$.curriculum[1]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'thiet-ke-co-khi'
   AND (json_extract(json, '$.curriculum[1]') = 'Explore how to read and analyse a technical drawing.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.audience', CASE WHEN json_extract(json, '$.audience') = 'upper secondary students' THEN 'high school students' ELSE json_extract(json, '$.audience') END,
         '$.curriculum[2]', CASE WHEN json_extract(json, '$.curriculum[2]') = 'Session 3 – Colour wizardry' THEN 'Session 3 – Color wizardry' ELSE json_extract(json, '$.curriculum[2]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'website-chuyen-sau'
   AND (json_extract(json, '$.audience') = 'upper secondary students'
        OR json_extract(json, '$.curriculum[2]') = 'Session 3 – Colour wizardry');

UPDATE course_detail
   SET json = json_replace(json,
         '$.curriculum[1]', CASE WHEN json_extract(json, '$.curriculum[1]') = 'Collect and analyse historical customer data.' THEN 'Collect and analyze historical customer data.' ELSE json_extract(json, '$.curriculum[1]') END,
         '$.curriculum[2]', CASE WHEN json_extract(json, '$.curriculum[2]') = 'Apply the Naïve Bayes algorithm to predict customer behaviour from that data.' THEN 'Apply the Naïve Bayes algorithm to predict customer behavior from that data.' ELSE json_extract(json, '$.curriculum[2]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'xac-suat-hoc-may'
   AND (json_extract(json, '$.curriculum[1]') = 'Collect and analyse historical customer data.'
        OR json_extract(json, '$.curriculum[2]') = 'Apply the Naïve Bayes algorithm to predict customer behaviour from that data.');

UPDATE course_detail
   SET json = json_replace(json,
         '$.audience', CASE WHEN json_extract(json, '$.audience') = 'primary and lower secondary students' THEN 'elementary and middle school students' ELSE json_extract(json, '$.audience') END,
         '$.curriculum[3]', CASE WHEN json_extract(json, '$.curriculum[3]') = 'Session 4 – A world of colours' THEN 'Session 4 – A world of colors' ELSE json_extract(json, '$.curriculum[3]') END),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE locale = 'en' AND source = 'handwritten' AND course_id = 'xe-robot-chuyen-sau'
   AND (json_extract(json, '$.audience') = 'primary and lower secondary students'
        OR json_extract(json, '$.curriculum[3]') = 'Session 4 – A world of colours');
