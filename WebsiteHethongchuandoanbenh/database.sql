CREATE DATABASE IF NOT EXISTS hethongdudoanbenh
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE hethongdudoanbenh;

-- 1. Vai trò (role: user, doctor, admin)
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);
INSERT INTO roles (name) VALUES ('user'), ('doctor'), ('admin');

-- 2. Người dùng
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role_id INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- 3. Admin (tùy chọn, mở rộng cho ML hệ thống)
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    permissions TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 4. Bệnh
CREATE TABLE diseases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

-- 5. Triệu chứng
CREATE TABLE symptoms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- 6. Liên kết bệnh - triệu chứng (n-n)
CREATE TABLE disease_symptoms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    disease_id INT NOT NULL,
    symptom_id INT NOT NULL,
    FOREIGN KEY (disease_id) REFERENCES diseases(id),
    FOREIGN KEY (symptom_id) REFERENCES symptoms(id)
);

-- 7. Lịch sử dự đoán
CREATE TABLE predictions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    disease_id INT NOT NULL,
    probability FLOAT NOT NULL,
    result VARCHAR(50),
    predicted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (disease_id) REFERENCES diseases(id)
);

ALTER TABLE diseases
  ADD COLUMN aliases VARCHAR(255) NULL,
  ADD COLUMN popularity INT DEFAULT 0;

ALTER TABLE symptoms
  ADD COLUMN aliases VARCHAR(255) NULL,
  ADD COLUMN popularity INT DEFAULT 0;

CREATE INDEX idx_diseases_name ON diseases(name);
CREATE INDEX idx_diseases_pop  ON diseases(popularity);
CREATE INDEX idx_symptoms_name ON symptoms(name);
CREATE INDEX idx_symptoms_pop  ON symptoms(popularity);

-- Admin mặc định
INSERT INTO users (name,email,password,role_id)
VALUES ('Admin','vanson@gmail.com', SHA2('admin123',256), 1);

INSERT INTO diseases (name, description, aliases, popularity) VALUES
('Viêm xoang', 'Viêm các xoang cạnh mũi gây đau mặt, nghẹt mũi', 'Sinusitis', 9),
('Hen phế quản', 'Tắc nghẽn đường thở tái diễn do viêm mạn tính', 'Asthma', 13),
('Bệnh phổi tắc nghẽn mạn tính', 'Giảm lưu thông khí tiến triển', 'COPD, Chronic obstructive pulmonary disease', 11),
('Lao phổi', 'Nhiễm Mycobacterium tuberculosis ở phổi', 'Pulmonary tuberculosis, TB', 10),
('Viêm dạ dày', 'Viêm niêm mạc dạ dày gây đau thượng vị', 'Gastritis', 12),
('Loét dạ dày tá tràng', 'Ổ loét ở dạ dày hoặc tá tràng', 'Peptic ulcer disease, Duodenal ulcer', 10),
('Trào ngược dạ dày - thực quản', 'Dịch dạ dày trào lên thực quản', 'GERD, Reflux', 15),
('Hội chứng ruột kích thích', 'Rối loạn chức năng ống tiêu hoá, đau bụng, rối loạn phân', 'IBS, Irritable bowel syndrome', 9),
('Táo bón chức năng', 'Giảm tần suất đi tiêu, phân cứng', 'Constipation', 8),
('Viêm ruột thừa', 'Viêm cấp tính ruột thừa, đau hố chậu phải', 'Appendicitis', 14),
('Viêm đại tràng', 'Viêm niêm mạc đại tràng, đau bụng, rối loạn tiêu', 'Colitis', 9),
('Nhiễm trùng tiểu', 'Nhiễm khuẩn đường tiết niệu', 'UTI, Urinary tract infection', 13),
('Viêm bàng quang', 'Nhiễm khuẩn bàng quang gây tiểu buốt rắt', 'Cystitis', 9),
('Sỏi thận', 'Sỏi kết tinh trong hệ tiết niệu gây cơn đau quặn thận', 'Renal stone, Nephrolithiasis', 10),
('Viêm gan A', 'Viêm gan do virus HAV', 'Hepatitis A', 6),
('Viêm gan C', 'Viêm gan do virus HCV', 'Hepatitis C', 7),
('Gan nhiễm mỡ', 'Tích tụ mỡ trong gan', 'Fatty liver, NAFLD', 10),
('Viêm tụy cấp', 'Viêm cấp tính tuyến tụy, đau thượng vị dữ dội', 'Acute pancreatitis', 7),
('Sỏi mật', 'Sỏi ở túi mật/đường mật', 'Gallstones, Cholelithiasis', 8),
('Dị ứng thời tiết', 'Phản ứng dị ứng khi thay đổi thời tiết', 'Seasonal allergy, Allergic rhinitis', 12),
('Mề đay', 'Mảng nổi mẩn ngứa thoáng qua', 'Urticaria, Hives', 11),
('Viêm da cơ địa', 'Chàm thể tạng mạn tính', 'Atopic dermatitis, Eczema', 10),
('Nấm da', 'Nhiễm nấm da gây ngứa, tróc vảy', 'Tinea, Dermatophytosis', 8),
('Zona', 'Tái hoạt động VZV gây mụn nước theo dải', 'Herpes zoster, Shingles', 9),
('Viêm kết mạc', 'Mắt đỏ, ghèn do viêm kết mạc', 'Conjunctivitis, Pink eye', 12),
('Viêm tai giữa', 'Viêm nhiễm tai giữa, đau tai, sốt', 'Otitis media', 9),
('Viêm amidan cấp', 'Sưng đau amidan, nuốt đau, sốt', 'Tonsillitis, Acute tonsillitis', 11),
('Viêm xoang dị ứng', 'Viêm xoang do cơ chế dị ứng', 'Allergic sinusitis', 7),
('Viêm khớp dạng thấp', 'Bệnh tự miễn gây viêm nhiều khớp nhỏ', 'Rheumatoid arthritis, RA', 8),
('Gout', 'Lắng đọng tinh thể urat ở khớp, đau sưng cấp', 'Gouty arthritis', 10),
('Thoái hoá khớp gối', 'Mòn sụn khớp gây đau khi vận động', 'Knee osteoarthritis, OA', 9),
('Đau thần kinh toạ', 'Chèn ép dây thần kinh hông to', 'Sciatica', 9),
('Migraine', 'Đau đầu từng cơn, một bên, kèm buồn nôn, sợ sáng', 'Migraine headache', 10),
('Rối loạn lo âu', 'Lo lắng quá mức kéo dài', 'Generalized anxiety disorder, Anxiety', 8),
('Trầm cảm', 'Khí sắc trầm buồn kéo dài, mất hứng thú', 'Depression, Major depressive disorder', 8);


INSERT INTO symptoms (name, aliases, popularity) VALUES
('Nghẹt mũi', 'Nasal congestion', 14),
('Chảy mũi', 'Rhinorrhea, Runny nose', 13),
('Đau xoang mặt', 'Facial pain/pressure', 10),
('Khò khè', 'Wheezing', 11),
('Thở rít', 'Stridor', 5),
('Ho khan', 'Dry cough', 14),
('Ho có đờm', 'Productive cough', 13),
('Đờm xanh vàng', 'Purulent sputum', 8),
('Đau ngực', 'Chest pain', 12),
('Đau thượng vị', 'Epigastric pain', 12),
('Ợ nóng', 'Heartburn', 12),
('Ợ chua', 'Acid regurgitation', 10),
('Buồn nôn', 'Nausea', 13),
('Chán ăn', 'Anorexia', 9),
('Sụt cân', 'Weight loss', 9),
('Táo bón', 'Constipation', 11),
('Bụng chướng', 'Abdominal bloating', 9),
('Đau hố chậu phải', 'Right lower quadrant pain', 12),
('Tiểu buốt', 'Dysuria', 12),
('Tiểu rắt', 'Urinary frequency', 11),
('Tiểu đục', 'Cloudy urine', 9),
('Đau lưng', 'Low back pain', 13),
('Đau khớp', 'Arthralgia, Joint pain', 12),
('Sưng khớp', 'Joint swelling', 10),
('Đỏ khớp', 'Joint redness', 8),
('Cứng khớp buổi sáng', 'Morning stiffness', 8),
('Đau ngón chân cái', 'First MTP pain', 8),
('Nốt tophi', 'Tophus', 6),
('Mụn nước dải', 'Vesicular rash in a band', 9),
('Ngứa da', 'Pruritus', 12),
('Tróc vảy da', 'Scaling', 9),
('Đỏ mắt', 'Red eye', 12),
('Chảy ghèn mắt', 'Eye discharge', 11),
('Sợ sáng', 'Photophobia', 7),
('Đau tai', 'Otalgia', 9),
('Chảy mủ tai', 'Otorrhea', 7),
('Giảm thính lực', 'Hearing loss', 8),
('Nhức đầu một bên', 'Unilateral headache', 10),
('Mất ngủ', 'Insomnia', 10),
('Hồi hộp tim nhanh', 'Palpitation', 9),
('Đổ mồ hôi đêm', 'Night sweats', 8),
('Vàng da', 'Jaundice', 8),
('Nước tiểu sẫm', 'Dark urine', 8),
('Đau hạ sườn phải', 'Right upper quadrant pain', 9),
('Nổi hạch', 'Lymphadenopathy', 7),
('Cứng gáy', 'Neck stiffness', 6);

-- Viêm xoang
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm xoang' AND s.name IN ('Đau đầu','Nghẹt mũi','Đau xoang mặt','Chảy mũi','Ớn lạnh');
-- Hen phế quản
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Hen phế quản' AND s.name IN ('Khò khè','Khó thở','Ho khan','Hồi hộp tim nhanh');
-- COPD
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Bệnh phổi tắc nghẽn mạn tính' AND s.name IN ('Khó thở','Ho có đờm','Đờm xanh vàng','Đau ngực','Mệt mỏi');
-- Lao phổi
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Lao phổi' AND s.name IN ('Sốt','Ho có đờm','Đổ mồ hôi đêm','Sụt cân','Đau ngực');
-- Viêm dạ dày
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm dạ dày' AND s.name IN ('Đau thượng vị','Buồn nôn','Chán ăn','Đau đầu');
-- Loét dạ dày tá tràng
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Loét dạ dày tá tràng' AND s.name IN ('Đau thượng vị','Ợ chua','Ợ nóng','Buồn nôn','Đau lưng');
-- GERD
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Trào ngược dạ dày - thực quản' AND s.name IN ('Ợ nóng','Ợ chua','Ho khan','Đau ngực','Chán ăn');
-- IBS
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Hội chứng ruột kích thích' AND s.name IN ('Đau bụng','Bụng chướng','Tiêu chảy','Táo bón','Mệt mỏi');
-- Táo bón chức năng
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Táo bón chức năng' AND s.name IN ('Táo bón','Bụng chướng','Đau bụng','Mệt mỏi');
-- Viêm ruột thừa
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm ruột thừa' AND s.name IN ('Sốt','Đau hố chậu phải','Buồn nôn','Ói mửa','Bụng chướng');
-- Viêm đại tràng
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm đại tràng' AND s.name IN ('Đau bụng','Tiêu chảy','Bụng chướng','Mệt mỏi');
-- Nhiễm trùng tiểu (UTI)
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Nhiễm trùng tiểu' AND s.name IN ('Tiểu buốt','Tiểu rắt','Tiểu đục','Sốt','Đau lưng');
-- Viêm bàng quang
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm bàng quang' AND s.name IN ('Tiểu buốt','Tiểu rắt','Tiểu đục','Đau bụng');
-- Sỏi thận
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Sỏi thận' AND s.name IN ('Đau lưng','Tiểu buốt','Tiểu đục','Nôn mửa');
-- Viêm gan A
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm gan A' AND s.name IN ('Sốt','Mệt mỏi','Vàng da','Nước tiểu sẫm','Chán ăn');
-- Viêm gan C
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm gan C' AND s.name IN ('Mệt mỏi','Vàng da','Nước tiểu sẫm','Sụt cân','Đau hạ sườn phải');
-- Gan nhiễm mỡ
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Gan nhiễm mỡ' AND s.name IN ('Mệt mỏi','Đau hạ sườn phải','Chán ăn');
-- Viêm tụy cấp
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm tụy cấp' AND s.name IN ('Đau thượng vị','Nôn mửa','Buồn nôn','Sốt');
-- Sỏi mật
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Sỏi mật' AND s.name IN ('Đau hạ sườn phải','Buồn nôn','Nôn mửa','Sốt');
-- Dị ứng thời tiết / Viêm mũi dị ứng
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Dị ứng thời tiết' AND s.name IN ('Nghẹt mũi','Chảy mũi','Hắt hơi','Ngứa da','Đỏ mắt');
-- Mề đay
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Mề đay' AND s.name IN ('Phát ban','Ngứa da','Mụn nước dải');
-- Viêm da cơ địa
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm da cơ địa' AND s.name IN ('Ngứa da','Tróc vảy da','Phát ban');
-- Nấm da
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Nấm da' AND s.name IN ('Ngứa da','Tróc vảy da','Phát ban');
-- Zona
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Zona' AND s.name IN ('Mụn nước dải','Đau đầu','Ngứa da');
-- Viêm kết mạc
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm kết mạc' AND s.name IN ('Đỏ mắt','Chảy ghèn mắt','Sợ sáng');
-- Viêm tai giữa
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm tai giữa' AND s.name IN ('Đau tai','Sốt','Chảy mủ tai','Giảm thính lực');
-- Viêm amidan cấp
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm amidan cấp' AND s.name IN ('Sốt','Đau họng','Mệt mỏi','Chảy mũi');
-- Viêm xoang dị ứng
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm xoang dị ứng' AND s.name IN ('Nghẹt mũi','Đau xoang mặt','Chảy mũi','Đau đầu');
-- Viêm khớp dạng thấp
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Viêm khớp dạng thấp' AND s.name IN ('Đau khớp','Sưng khớp','Cứng khớp buổi sáng','Mệt mỏi');
-- Gout
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Gout' AND s.name IN ('Đau ngón chân cái','Sưng khớp','Đỏ khớp','Nốt tophi');
-- Thoái hoá khớp gối
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Thoái hoá khớp gối' AND s.name IN ('Đau khớp','Cứng khớp buổi sáng','Đau lưng');
-- Đau thần kinh toạ
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Đau thần kinh toạ' AND s.name IN ('Đau lưng','Tê bì','Đau lan xuống chân');
-- Migraine
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Migraine' AND s.name IN ('Nhức đầu một bên','Buồn nôn','Sợ sáng');
-- Rối loạn lo âu
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Rối loạn lo âu' AND s.name IN ('Mất ngủ','Hồi hộp tim nhanh','Mệt mỏi');
-- Trầm cảm
INSERT INTO disease_symptoms (disease_id, symptom_id)
SELECT d.id, s.id FROM diseases d, symptoms s
WHERE d.name='Trầm cảm' AND s.name IN ('Mệt mỏi','Mất ngủ','Chán ăn','Sụt cân');




