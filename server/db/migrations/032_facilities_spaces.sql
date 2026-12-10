-- 032: section Thiết bị chia làm HAI KHÔNG GIAN FabLab | STEM Lab (người dùng yêu cầu 2026-12-10).
-- Sinh bằng máy từ src/i18n/{vi,en}.js — sửa corpus rồi sinh lại, đừng sửa tay JSON dưới đây.
--
-- Theo TỪNG ngôn ngữ, mỗi câu tự chốt nên chạy lại không đổi gì; database trống (trước seed)
-- không có dòng nào khớp nên mọi câu là no-op:
--
-- 1. facilities: thêm `groups`, thay `items` bằng 6 khu vực (mỗi khu có `group`); đổi `title`
--    CHỈ khi còn nguyên văn cũ. eyebrow / description / imageAlt / hidden giữ nguyên. Chốt: chưa
--    có `groups` VÀ chỉ có đúng các ô cũ (admin đã tự thêm ô thì bỏ qua — sửa tay trong
--    dashboard, kẻo mất ô của admin).
-- 2. equipment: máy trỏ `cnc` / `laser` → `workshop` (khu xưởng). Chỉ khi facilities đã có
--    `groups` — không thì máy trỏ vào ô không có.
-- 3. nav: mục "Thiết bị" của nhánh FabLab → "Không gian FabLab" `#facilities-fablab` (chỉ khi
--    còn nguyên nhãn + href cũ); chèn "Không gian STEM Lab" `#facilities-stemlab` vào ĐẦU nhánh
--    StemLab (chốt "chưa có id stemlab-space"). Cả hai chỉ khi facilities đã có `groups` (neo
--    `#facilities-<id>` mới tồn tại).
-- 4. binding (scope `facility`, không có cột ngôn ngữ): ảnh `electronics-lab` thực ra chụp khu
--    TRƯNG BÀY STEM → chuyển sang `stem-showcase`; ảnh `cnc` → `workshop`. Ảnh `laser` để
--    mồ côi có chủ đích (khu laser đã gộp vào xưởng; thêm lại id `laser` là ảnh tự về).
--
-- `rev`: facilities +1, equipment +1, nav +2 mỗi ngôn ngữ (tổng +8).

-- ===== vi =====

UPDATE section
   SET json = json_set(json,
                       '$.groups', json('[{"id":"fablab","title":"FabLab","description":"Xưởng chế tạo số mở cho sinh viên, giảng viên và cộng đồng: từ học tập, nghiên cứu, thiết kế mạch đến gia công và in 3D."},{"id":"stemlab","title":"STEM Lab","description":"Không gian trưng bày và lớp học STEM dành cho học sinh các cấp."}]'),
                       '$.items', json('[{"id":"study","group":"fablab","title":"Khu vực học tập và nghiên cứu","description":"Bàn làm việc chung để học tập, thảo luận nhóm và nghiên cứu dự án."},{"id":"electronics-lab","group":"fablab","title":"Khu vực điện, điện tử","description":"Trạm hàn, đo kiểm và thiết kế mạch in."},{"id":"workshop","group":"fablab","title":"Khu vực xưởng","description":"Máy phay CNC, máy tiện, máy cưa lọng và máy cắt laser để gia công gỗ, nhựa, kim loại và vật liệu tấm."},{"id":"printer-3d","group":"fablab","title":"Khu vực in 3D và đồ án","description":"In và scan 3D, cùng không gian thực hiện đồ án từ bản thiết kế số đến mô hình hoàn chỉnh."},{"id":"stem-showcase","group":"stemlab","title":"Khu vực trưng bày STEM","description":"Trưng bày các bộ kit và mô hình STEM cho học sinh tham quan, khám phá."},{"id":"stem-classroom","group":"stemlab","title":"Khu vực lớp học STEM","description":"Nơi diễn ra các khóa học STEM và chương trình trải nghiệm STEM."}]'),
                       '$.title', CASE WHEN json_extract(json, '$.title') = 'Xưởng mở với công nghệ chế tạo số'
                                       THEN 'Không gian sáng tạo và học tập' ELSE json_extract(json, '$.title') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'facilities' AND locale = 'vi'
   AND json_type(json, '$.groups') IS NULL
   AND NOT EXISTS (SELECT 1 FROM json_each(section.json, '$.items') i
                    WHERE json_extract(i.value, '$.id') NOT IN ('printer-3d', 'cnc', 'laser', 'electronics-lab'));

UPDATE section
   SET json = json_set(json, '$.items',
         (SELECT json_group_array(json(CASE WHEN json_extract(i.value, '$.facility') IN ('cnc', 'laser')
                                            THEN json_set(i.value, '$.facility', 'workshop') ELSE i.value END)
                                  ORDER BY i.key)
            FROM json_each(section.json, '$.items') i)),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'equipment' AND locale = 'vi'
   AND EXISTS (SELECT 1 FROM section f WHERE f.key = 'facilities' AND f.locale = 'vi' AND json_type(f.json, '$.groups') = 'array')
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.items') i
                WHERE json_extract(i.value, '$.facility') IN ('cnc', 'laser'));

UPDATE section
   SET json = json_set(json,
         '$.links[' || (SELECT p.key FROM json_each(section.json, '$.links') p WHERE json_extract(p.value, '$.id') = 'fablab') || '].children[' ||
           (SELECT c.key FROM json_each(section.json, '$.links[' || (SELECT p.key FROM json_each(section.json, '$.links') p WHERE json_extract(p.value, '$.id') = 'fablab') || '].children') c
             WHERE json_extract(c.value, '$.id') = 'facilities') || ']',
         json('{"id":"facilities","label":"Không gian FabLab","href":"#facilities-fablab"}')),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'nav' AND locale = 'vi'
   AND EXISTS (SELECT 1 FROM section f WHERE f.key = 'facilities' AND f.locale = 'vi' AND json_type(f.json, '$.groups') = 'array')
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.links') p, json_each(p.value, '$.children') c
                WHERE json_extract(p.value, '$.id') = 'fablab'
                  AND json_extract(c.value, '$.id') = 'facilities'
                  AND json_extract(c.value, '$.href') = '#facilities'
                  AND json_extract(c.value, '$.label') = 'Thiết bị');

UPDATE section
   SET json = json_set(json, '$.links[' || (SELECT p.key FROM json_each(section.json, '$.links') p WHERE json_extract(p.value, '$.id') = 'stemlab') || '].children',
         (SELECT json_group_array(json(v) ORDER BY o) FROM (
            SELECT '{"id":"stemlab-space","label":"Không gian STEM Lab","href":"#facilities-stemlab"}' AS v, 0 AS o
            UNION ALL
            SELECT c.value, c.key + 1 FROM json_each(section.json, '$.links[' || (SELECT p.key FROM json_each(section.json, '$.links') p WHERE json_extract(p.value, '$.id') = 'stemlab') || '].children') c
         ))),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'nav' AND locale = 'vi'
   AND EXISTS (SELECT 1 FROM section f WHERE f.key = 'facilities' AND f.locale = 'vi' AND json_type(f.json, '$.groups') = 'array')
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.links') p
                WHERE json_extract(p.value, '$.id') = 'stemlab' AND json_type(p.value, '$.children') = 'array')
   AND NOT EXISTS (SELECT 1 FROM json_each(section.json, '$.links') p, json_each(p.value, '$.children') c
                    WHERE json_extract(c.value, '$.id') = 'stemlab-space');

-- ===== en =====

UPDATE section
   SET json = json_set(json,
                       '$.groups', json('[{"id":"fablab","title":"FabLab","description":"An open digital fabrication workshop for students, faculty and the community — from study, research and circuit design to machining and 3D printing."},{"id":"stemlab","title":"STEM Lab","description":"STEM exhibits and classrooms for school students of every level."}]'),
                       '$.items', json('[{"id":"study","group":"fablab","title":"Study & research area","description":"Shared desks for study, group discussion and project research."},{"id":"electronics-lab","group":"fablab","title":"Electrical & electronics area","description":"Soldering stations, test gear and PCB design."},{"id":"workshop","group":"fablab","title":"Workshop","description":"CNC mills, a lathe, a scroll saw and a laser cutter for wood, plastic, metal and sheet materials."},{"id":"printer-3d","group":"fablab","title":"3D printing & project area","description":"3D printing and scanning, plus room to take projects from digital design to finished model."},{"id":"stem-showcase","group":"stemlab","title":"STEM showcase","description":"STEM kits and models on display for students to see and explore."},{"id":"stem-classroom","group":"stemlab","title":"STEM classroom","description":"Home to our STEM courses and STEM experience programs."}]'),
                       '$.title', CASE WHEN json_extract(json, '$.title') = 'An open workshop for digital fabrication'
                                       THEN 'A space to create and learn' ELSE json_extract(json, '$.title') END),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'facilities' AND locale = 'en'
   AND json_type(json, '$.groups') IS NULL
   AND NOT EXISTS (SELECT 1 FROM json_each(section.json, '$.items') i
                    WHERE json_extract(i.value, '$.id') NOT IN ('printer-3d', 'cnc', 'laser', 'electronics-lab'));

UPDATE section
   SET json = json_set(json, '$.items',
         (SELECT json_group_array(json(CASE WHEN json_extract(i.value, '$.facility') IN ('cnc', 'laser')
                                            THEN json_set(i.value, '$.facility', 'workshop') ELSE i.value END)
                                  ORDER BY i.key)
            FROM json_each(section.json, '$.items') i)),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'equipment' AND locale = 'en'
   AND EXISTS (SELECT 1 FROM section f WHERE f.key = 'facilities' AND f.locale = 'en' AND json_type(f.json, '$.groups') = 'array')
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.items') i
                WHERE json_extract(i.value, '$.facility') IN ('cnc', 'laser'));

UPDATE section
   SET json = json_set(json,
         '$.links[' || (SELECT p.key FROM json_each(section.json, '$.links') p WHERE json_extract(p.value, '$.id') = 'fablab') || '].children[' ||
           (SELECT c.key FROM json_each(section.json, '$.links[' || (SELECT p.key FROM json_each(section.json, '$.links') p WHERE json_extract(p.value, '$.id') = 'fablab') || '].children') c
             WHERE json_extract(c.value, '$.id') = 'facilities') || ']',
         json('{"id":"facilities","label":"FabLab space","href":"#facilities-fablab"}')),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'nav' AND locale = 'en'
   AND EXISTS (SELECT 1 FROM section f WHERE f.key = 'facilities' AND f.locale = 'en' AND json_type(f.json, '$.groups') = 'array')
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.links') p, json_each(p.value, '$.children') c
                WHERE json_extract(p.value, '$.id') = 'fablab'
                  AND json_extract(c.value, '$.id') = 'facilities'
                  AND json_extract(c.value, '$.href') = '#facilities'
                  AND json_extract(c.value, '$.label') = 'Facilities');

UPDATE section
   SET json = json_set(json, '$.links[' || (SELECT p.key FROM json_each(section.json, '$.links') p WHERE json_extract(p.value, '$.id') = 'stemlab') || '].children',
         (SELECT json_group_array(json(v) ORDER BY o) FROM (
            SELECT '{"id":"stemlab-space","label":"STEM Lab space","href":"#facilities-stemlab"}' AS v, 0 AS o
            UNION ALL
            SELECT c.value, c.key + 1 FROM json_each(section.json, '$.links[' || (SELECT p.key FROM json_each(section.json, '$.links') p WHERE json_extract(p.value, '$.id') = 'stemlab') || '].children') c
         ))),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'nav' AND locale = 'en'
   AND EXISTS (SELECT 1 FROM section f WHERE f.key = 'facilities' AND f.locale = 'en' AND json_type(f.json, '$.groups') = 'array')
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.links') p
                WHERE json_extract(p.value, '$.id') = 'stemlab' AND json_type(p.value, '$.children') = 'array')
   AND NOT EXISTS (SELECT 1 FROM json_each(section.json, '$.links') p, json_each(p.value, '$.children') c
                    WHERE json_extract(c.value, '$.id') = 'stemlab-space');

-- ===== binding (chung hai ngôn ngữ) =====

UPDATE binding SET item_id = 'stem-showcase', note = NULL
 WHERE scope = 'facility' AND item_id = 'electronics-lab'
   AND EXISTS (SELECT 1 FROM section f WHERE f.key = 'facilities' AND f.locale = 'vi' AND json_type(f.json, '$.groups') = 'array')
   AND NOT EXISTS (SELECT 1 FROM binding b WHERE b.scope = 'facility' AND b.item_id = 'stem-showcase');

UPDATE binding SET item_id = 'workshop', note = NULL
 WHERE scope = 'facility' AND item_id = 'cnc'
   AND EXISTS (SELECT 1 FROM section f WHERE f.key = 'facilities' AND f.locale = 'vi' AND json_type(f.json, '$.groups') = 'array')
   AND NOT EXISTS (SELECT 1 FROM binding b WHERE b.scope = 'facility' AND b.item_id = 'workshop');
