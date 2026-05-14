-- Expanded medicine catalog (comprehensive)
INSERT IGNORE INTO medicines (id, name, description, stock) VALUES
-- Pain & Fever
(1,  'Paracetamol',      'Fever reducer and pain reliever',              200),
(2,  'Ibuprofen',        'Anti-inflammatory pain reliever (NSAID)',       150),
(3,  'Aspirin',          'Pain reliever and blood thinner',               100),
(4,  'Diclofenac',       'NSAID for arthritis and muscle pain',            80),
(5,  'Tramadol',         'Moderate to severe pain relief (opioid)',         50),

-- Antibiotics
(6,  'Amoxicillin',      'Broad-spectrum antibiotic (penicillin)',         150),
(7,  'Azithromycin',     'Antibiotic for respiratory infections',          100),
(8,  'Ciprofloxacin',    'Antibiotic for urinary/respiratory infections',   80),
(9,  'Metronidazole',    'Antibiotic for anaerobic/parasitic infections',   90),
(10, 'Doxycycline',      'Broad-spectrum antibiotic and antimalarial',      70),

-- Gastrointestinal
(11, 'Omeprazole',       'Proton pump inhibitor for acid reflux',         120),
(12, 'Pantoprazole',     'Proton pump inhibitor for GERD/ulcers',         100),
(13, 'Domperidone',      'Anti-nausea and gastric motility agent',        110),
(14, 'Ondansetron',      'Anti-emetic for nausea and vomiting',            60),
(15, 'Metoclopramide',   'Antiemetic and gastric prokinetic',              75),

-- Cardiovascular
(16, 'Amlodipine',       'Calcium channel blocker for hypertension',       90),
(17, 'Atenolol',         'Beta-blocker for high blood pressure',           85),
(18, 'Lisinopril',       'ACE inhibitor for hypertension/heart failure',   70),
(19, 'Atorvastatin',     'Statin for high cholesterol',                    80),
(20, 'Metoprolol',       'Beta-blocker for angina and arrhythmia',         65),

-- Diabetes
(21, 'Metformin',        'First-line oral diabetes medication',           100),
(22, 'Glibenclamide',    'Sulfonylurea for type 2 diabetes',               60),
(23, 'Insulin Glargine', 'Long-acting insulin for diabetes',               40),

-- Respiratory
(24, 'Salbutamol',       'Bronchodilator inhaler for asthma/COPD',         80),
(25, 'Montelukast',      'Leukotriene inhibitor for asthma/allergies',     70),
(26, 'Cetirizine',       'Antihistamine for allergic rhinitis/urticaria', 130),
(27, 'Loratadine',       'Non-drowsy antihistamine for allergies',        120),

-- Vitamins & Supplements
(28, 'Vitamin C',        'Ascorbic acid immune booster',                  200),
(29, 'Vitamin D3',       'Cholecalciferol for bone health',               150),
(30, 'Folic Acid',       'B-vitamin for cell growth and pregnancy',       180),
(31, 'Zinc Sulfate',     'Mineral supplement for immunity and healing',   160),
(32, 'Calcium Carbonate','Mineral supplement for bone strength',          140),

-- Topical / Others
(33, 'Betamethasone',    'Corticosteroid cream for skin inflammation',     55),
(34, 'Clotrimazole',     'Antifungal cream for skin/vaginal infections',   65),
(35, 'Hydrocortisone',   'Mild corticosteroid for rashes/itching',         70);
