import SuperAdminController from './SuperAdminController'
import AdminPortalController from './AdminPortalController'
import EmployeePortalController from './EmployeePortalController'
import TraineePortalController from './TraineePortalController'
import UserPortalController from './UserPortalController'
import TraineeSheetController from './TraineeSheetController'
import Settings from './Settings'
const Controllers = {
    SuperAdminController: Object.assign(SuperAdminController, SuperAdminController),
AdminPortalController: Object.assign(AdminPortalController, AdminPortalController),
EmployeePortalController: Object.assign(EmployeePortalController, EmployeePortalController),
TraineePortalController: Object.assign(TraineePortalController, TraineePortalController),
UserPortalController: Object.assign(UserPortalController, UserPortalController),
TraineeSheetController: Object.assign(TraineeSheetController, TraineeSheetController),
Settings: Object.assign(Settings, Settings),
}

export default Controllers