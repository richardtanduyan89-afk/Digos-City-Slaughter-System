<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Document;
use App\Models\MeatInspection;
use App\Models\RequiredForm;
use App\Models\SlaughterBatch;
use App\Models\SpeciesPrice;
use App\Models\StdrRecord;
use App\Models\TrainingEvaluation;
use App\Models\User;
use App\Support\SlaughterhouseAccess;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Users (Super Admin, Staff Admin, Trainee)
        $users = [
            [
                'name' => 'Dr. R. Morales',
                'email' => 'admin@digoscity.gov.ph',
                'password' => Hash::make('admin'),
                'role' => 'Super Admin',
                'department' => 'All Modules',
                'approval_status' => 'Approved',
                'station' => 'All Stations',
                'work_schedule' => 'Mon – Sat · 07:00 AM – 04:00 PM',
                'duty_status' => 'On Duty',
            ],
            [
                'name' => 'M. Santos',
                'email' => 'inspector@digoscity.gov.ph',
                'password' => Hash::make('staff123'),
                'role' => 'Admin',
                'department' => 'Meat Inspection & Records',
                'approval_status' => 'Approved',
                'station' => 'Cow & Carabao Line',
                'work_schedule' => 'Shift A · 03:00 AM – 11:00 AM',
                'duty_status' => 'On Duty',
            ],
            [
                'name' => 'J. Reyes',
                'email' => 'production@digoscity.gov.ph',
                'password' => Hash::make('staff123'),
                'role' => 'Employee',
                'department' => 'Slaughter Production & Lairage',
                'approval_status' => 'Approved',
                'station' => 'Pig & Goat Line',
                'work_schedule' => 'Shift A · 02:30 AM – 10:30 AM',
                'duty_status' => 'On Duty',
            ],
            [
                'name' => 'A. Dela Cruz',
                'email' => 'trainee.delacruz@digoscity.gov.ph',
                'password' => Hash::make('trainee123'),
                'role' => 'Trainee',
                'department' => 'Butchery BASIC, RAT, ATT Training',
                'approval_status' => 'Approved',
                'station' => 'Dressing Line & Dispatch',
                'work_schedule' => 'Shift B · 10:00 AM – 06:00 PM',
                'duty_status' => 'Next Shift',
            ],
        ];

        SlaughterhouseAccess::ensureSeeded();

        foreach ($users as $u) {
            $u['email_verified_at'] = now();
            $createdUser = User::updateOrCreate(['email' => $u['email']], $u);
            SlaughterhouseAccess::syncUserAccess($createdUser, $createdUser->role);
        }

        // 2. Species Prices per Katay
        foreach (['Carabao' => 500, 'Cow' => 450, 'Pig (>50kg)' => 260, 'Pig (<=50kg)' => 150, 'Goat' => 150] as $sp => $price) {
            SpeciesPrice::updateOrCreate(['species' => $sp], ['price_per_katay' => $price]);
        }

        // 3. Official NMIS-POSM-F-034 STDR 31-Day Dataset (Oct-26)
        StdrRecord::truncate();
        $stdrSets = [
            'HOG' => [
                'am' => 10, 'pm' => 30,
                'days' => [
                    [1, 72, 5083], [2, 81, 5350], [3, 97, 6193], [4, 83, 5078], [5, 76, 5346],
                    [6, 75, 4983], [7, 61, 4179], [8, 77, 5579], [9, 75, 5061], [10, 98, 6105],
                    [11, 72, 4620], [12, 69, 4672], [13, 63, 4070], [14, 72, 4870], [15, 79, 5460],
                    [16, 75, 5010], [17, 111, 6976], [18, 79, 4960], [19, 73, 4845], [20, 70, 4263],
                    [21, 55, 4189], [22, 63, 4763], [23, 77, 5375], [24, 111, 6760], [25, 73, 4540],
                    [26, 78, 5154], [27, 76, 4820], [28, 79, 5147], [29, 73, 5016], [30, 85, 5656],
                    [31, 118, 6955],
                ],
            ],
            'CATTLE' => [
                'am' => 20, 'pm' => 60,
                'days' => [
                    [1, 12, 3420], [2, 14, 3980], [3, 15, 4250], [4, 11, 3190], [5, 13, 3710],
                    [6, 12, 3460], [7, 10, 2890], [8, 14, 4010], [9, 13, 3680], [10, 16, 4590],
                    [11, 11, 3150], [12, 12, 3440], [13, 10, 2860], [14, 13, 3720], [15, 14, 4040],
                    [16, 12, 3490], [17, 18, 5180], [18, 13, 3710], [19, 12, 3420], [20, 11, 3180],
                    [21, 9, 2610], [22, 11, 3190], [23, 13, 3740], [24, 17, 4890], [25, 12, 3450],
                    [26, 13, 3720], [27, 12, 3480], [28, 14, 4020], [29, 12, 3460], [30, 15, 4310],
                    [31, 19, 5470],
                ],
            ],
            'CARABAO' => [
                'am' => 20, 'pm' => 60,
                'days' => [
                    [1, 7, 2380], [2, 8, 2720], [3, 9, 3060], [4, 6, 2040], [5, 7, 2390],
                    [6, 8, 2710], [7, 6, 2050], [8, 8, 2740], [9, 7, 2370], [10, 10, 3410],
                    [11, 6, 2060], [12, 7, 2380], [13, 6, 2030], [14, 8, 2730], [15, 9, 3070],
                    [16, 7, 2390], [17, 11, 3750], [18, 8, 2720], [19, 7, 2380], [20, 6, 2040],
                    [21, 5, 1710], [22, 7, 2390], [23, 8, 2730], [24, 10, 3420], [25, 7, 2380],
                    [26, 8, 2740], [27, 7, 2390], [28, 8, 2730], [29, 7, 2380], [30, 9, 3080],
                    [31, 12, 4090],
                ],
            ],
            'GOAT' => [
                'am' => 5, 'pm' => 15,
                'days' => [
                    [1, 18, 540], [2, 20, 600], [3, 22, 660], [4, 16, 480], [5, 19, 570],
                    [6, 17, 510], [7, 14, 420], [8, 20, 605], [9, 18, 545], [10, 24, 720],
                    [11, 16, 485], [12, 17, 515], [13, 15, 450], [14, 19, 575], [15, 21, 630],
                    [16, 18, 540], [17, 26, 785], [18, 19, 570], [19, 17, 510], [20, 16, 480],
                    [21, 13, 390], [22, 15, 455], [23, 19, 575], [24, 25, 750], [25, 17, 510],
                    [26, 19, 575], [27, 18, 540], [28, 20, 600], [29, 18, 545], [30, 22, 660],
                    [31, 28, 845],
                ],
            ],
        ];

        $stdrRows = [];
        $now = now();
        foreach ($stdrSets as $species => $cfg) {
            foreach ($cfg['days'] as [$day, $heads, $weight]) {
                $am = $heads * $cfg['am'];
                $pm = $heads * $cfg['pm'];
                $stdrRows[] = [
                    'period_label' => 'Oct-26',
                    'period_year' => 2026,
                    'period_month' => 10,
                    'species' => $species,
                    'day' => $day,
                    'heads' => $heads,
                    'dressed_weight_kg' => $weight,
                    'am_rate' => $cfg['am'],
                    'pm_rate' => $cfg['pm'],
                    'am_fee' => $am,
                    'pm_fee' => $pm,
                    'total_fee' => $am + $pm,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }
        StdrRecord::insert($stdrRows);

        // 4. Meat Inspections
        $inspections = [
            ['record_code' => 'MIC-2026-884', 'record_type' => 'Meat Inspection Record', 'purpose_title' => 'Ante-Mortem & Post-Mortem Clearance', 'details' => 'Hog · 45 Head · 3,820 kg — Fit for human consumption & market release', 'encoded_by' => 'M. Santos', 'acknowledgement_status' => 'Noted'],
            ['record_code' => 'MIC-2026-883', 'record_type' => 'Inspection Report', 'purpose_title' => 'Post-Mortem Carcass & Organ Check', 'details' => 'Cattle · 28 Head · 11,480 kg — Passed; 0 condemned carcasses', 'encoded_by' => 'M. Santos', 'acknowledgement_status' => 'Noted'],
            ['record_code' => 'MIC-2026-882', 'record_type' => 'Inspection Form', 'purpose_title' => 'NMIS Daily Ante-Mortem Compliance Filing', 'details' => 'Carabao · 17 Head · 7,650 kg — Pre-slaughter health & lairage verification', 'encoded_by' => 'J. Reyes', 'acknowledgement_status' => 'For Review'],
            ['record_code' => 'MIC-2026-881', 'record_type' => 'Inspection Form', 'purpose_title' => 'Meat Inspection Certificate (MIC) Dispatch', 'details' => 'Goat · 10 Head · 340 kg — Dispatch clearance for public market transport', 'encoded_by' => 'J. Reyes', 'acknowledgement_status' => 'For Review'],
        ];
        foreach ($inspections as $ins) {
            MeatInspection::updateOrCreate(['record_code' => $ins['record_code']], $ins);
        }

        // 5. Slaughter Batches
        $batches = [
            ['batch_code' => 'SLR-104', 'species' => 'Carabao', 'head_count' => 17, 'weight_kg' => 7650, 'slaughter_date' => '22 Nov 2026', 'acknowledgement_status' => 'Noted'],
            ['batch_code' => 'SLR-103', 'species' => 'Cow', 'head_count' => 28, 'weight_kg' => 11480, 'slaughter_date' => '22 Nov 2026', 'acknowledgement_status' => 'Noted'],
            ['batch_code' => 'SLR-102', 'species' => 'Pig', 'head_count' => 45, 'weight_kg' => 3820, 'slaughter_date' => '22 Nov 2026', 'acknowledgement_status' => 'For Review'],
            ['batch_code' => 'SLR-101', 'species' => 'Goat', 'head_count' => 10, 'weight_kg' => 340, 'slaughter_date' => '22 Nov 2026', 'acknowledgement_status' => 'For Review'],
        ];
        foreach ($batches as $b) {
            SlaughterBatch::updateOrCreate(['batch_code' => $b['batch_code']], $b);
        }

        // 6. Required Employee Forms
        $forms = [
            ['form_code' => 'FRM-01', 'title' => 'Daily Ante-Mortem Inspection Form', 'employee_name' => 'M. Santos', 'due_date' => '20 Nov 2026', 'status' => 'Submitted', 'approval_status' => 'Approved', 'approved_by' => 'M. Santos (MI)'],
            ['form_code' => 'FRM-04', 'title' => 'Butchery RAT Evaluation Sheet', 'employee_name' => 'A. Dela Cruz (Trainee)', 'due_date' => '21 Nov 2026', 'status' => 'Pending', 'approval_status' => 'Pending'],
            ['form_code' => 'FRM-09', 'title' => 'Slaughter Floor Sanitation Checklist', 'employee_name' => 'C. Mendoza', 'due_date' => '18 Nov 2026', 'status' => 'Overdue', 'approval_status' => 'Pending'],
            ['form_code' => 'FRM-12', 'title' => 'Weekly Hygiene Compliance Form', 'employee_name' => 'K. Villanueva (Trainee)', 'due_date' => '17 Nov 2026', 'status' => 'Missing', 'approval_status' => 'Pending'],
        ];
        foreach ($forms as $f) {
            RequiredForm::updateOrCreate(['form_code' => $f['form_code']], $f);
        }

        // 7. Training Evaluations (BASIC, RAT, ATT with per-role attempt counters)
        $trainings = [
            ['trainee_name' => 'K. Villanueva', 'training_role' => 'BASIC', 'is_active_role' => true, 'tissue_test' => 'Pass', 'physical_fitness' => 'Completed', 'kill_floor' => 'Pass', 'grade' => 'Pass', 'eval_count' => 1, 'last_evaluated' => '20 Nov 2026'],
            ['trainee_name' => 'A. Dela Cruz', 'training_role' => 'BASIC', 'is_active_role' => false, 'tissue_test' => 'Pass', 'physical_fitness' => 'Completed', 'kill_floor' => 'Pass', 'grade' => 'Pass', 'eval_count' => 2, 'last_evaluated' => '14 Nov 2026'],
            ['trainee_name' => 'A. Dela Cruz', 'training_role' => 'RAT', 'is_active_role' => true, 'tissue_test' => 'Pass', 'enhancement' => '1', 'ielts_grade' => 'Pass (5+)', 'ielts_tracker' => '6', 'ppt' => 'Qualified', 'evaluation' => 'Pass', 'eval_count' => 2, 'last_evaluated' => '22 Nov 2026'],
            ['trainee_name' => 'R. Bautista', 'training_role' => 'ATT', 'is_active_role' => true, 'tissue_test' => 'Pass', 'improvement' => 'Improved', 'ielts_grade' => 'Pass (5+)', 'ielts_tracker' => '6', 'violation' => '0', 'status' => 'Active', 'eval_count' => 3, 'last_evaluated' => '22 Nov 2026'],
            ['trainee_name' => 'C. Mendoza', 'training_role' => 'RAT', 'is_active_role' => true, 'tissue_test' => 'Pass', 'enhancement' => '2', 'ielts_grade' => 'Pass (5+)', 'ielts_tracker' => '6', 'ppt' => 'Qualified', 'evaluation' => 'Pass', 'eval_count' => 1, 'last_evaluated' => '21 Nov 2026'],
            ['trainee_name' => 'J. Navarro', 'training_role' => 'BASIC', 'is_active_role' => true, 'tissue_test' => 'Pending', 'physical_fitness' => 'Incomplete', 'kill_floor' => 'Failed', 'grade' => 'Failed', 'eval_count' => 2, 'last_evaluated' => '21 Nov 2026'],
        ];
        foreach ($trainings as $t) {
            TrainingEvaluation::updateOrCreate(
                ['trainee_name' => $t['trainee_name'], 'training_role' => $t['training_role']],
                $t
            );
        }

        // 8. S-BERT Documents
        $docs = [
            ['code' => 'MIC-2026-884', 'module' => 'Meat Inspection Records', 'title' => 'Ante-Mortem & Post-Mortem Carcass Inspection Report (PDF)', 'entity' => 'Pig · Cow', 'content' => 'Passed 45 Pig heads (3,820 kg) and 28 Cow heads (11,480 kg). Zero condemned carcasses, verified NMIS SH 646 AA hygiene standards.', 'status' => 'Submitted'],
            ['code' => 'TRN-2026-041', 'module' => 'BASIC, RAT, ATT Training', 'title' => 'Butchery RAT Practical Assessment Sheet (PDF)', 'entity' => 'A. Dela Cruz (Trainee)', 'content' => 'Completed BASIC safety orientation; currently undergoing RAT Regular Advance Training carcass splitting and knife handling evaluation.', 'status' => 'Pending'],
            ['code' => 'FRM-2026-009', 'module' => 'Required Employee Forms', 'title' => 'Slaughter Floor Sanitation Checklist (Form)', 'entity' => 'C. Mendoza (Butcher)', 'content' => 'Required daily sanitation and washdown verification form for the Slaughter Floor & Dressing Line not submitted before 04:00 PM shift cutoff.', 'status' => 'Overdue'],
            ['code' => 'SLR-2026-412', 'module' => 'Slaughterhouse Records', 'title' => 'NMIS-POSM-F-034 Service Transaction Description Report (CSV)', 'entity' => 'Hog · Carabao · Goat', 'content' => 'Monthly STDR fees breakdown showing LGU Share (75%) and NMIS Share (25%) per DA AO No. 13, S. 1993.', 'status' => 'Submitted'],
        ];
        foreach ($docs as $d) {
            Document::updateOrCreate(['code' => $d['code']], $d);
        }

        // 9. Activity Logs (Time In / Time Out)
        if (ActivityLog::count() === 0) {
            ActivityLog::insert([
                ['user_name' => 'Dr. R. Morales', 'user_email' => 'admin@digoscity.gov.ph', 'role' => 'Super Admin', 'module' => 'Dashboard & STDR', 'activity' => 'Logged in & reviewed NMIS-POSM-F-034 STDR records', 'log_date' => '22 Nov 2026', 'time_in' => '07:05 AM', 'time_out' => '— (On Duty)', 'status' => 'On Duty', 'created_at' => $now, 'updated_at' => $now],
                ['user_name' => 'M. Santos', 'user_email' => 'inspector@digoscity.gov.ph', 'role' => 'Staff Admin', 'module' => 'Meat Inspection Records', 'activity' => 'Encoded MIC-2026-884 (45 Hog Heads)', 'log_date' => '22 Nov 2026', 'time_in' => '03:02 AM', 'time_out' => '11:08 AM', 'status' => 'Timed Out', 'created_at' => $now, 'updated_at' => $now],
                ['user_name' => 'J. Reyes', 'user_email' => 'production@digoscity.gov.ph', 'role' => 'Staff Admin', 'module' => 'Slaughterhouse Records', 'activity' => 'Recorded daily slaughter batch SLR-102', 'log_date' => '22 Nov 2026', 'time_in' => '02:35 AM', 'time_out' => '10:32 AM', 'status' => 'Timed Out', 'created_at' => $now, 'updated_at' => $now],
                ['user_name' => 'A. Dela Cruz', 'user_email' => 'trainee.delacruz@digoscity.gov.ph', 'role' => 'Trainee', 'module' => 'BASIC, RAT, ATT Training', 'activity' => 'Attended Practical RAT Carcass Splitting & Dressing Observation', 'log_date' => '22 Nov 2026', 'time_in' => '10:00 AM', 'time_out' => '— (On Duty)', 'status' => 'On Duty', 'created_at' => $now, 'updated_at' => $now],
            ]);
        }
    }
}
