import inspections from './inspections'
import prices from './prices'
import batches from './batches'
import forms from './forms'
import training from './training'
import documents from './documents'
import users from './users'
const superAdmin = {
    inspections: Object.assign(inspections, inspections),
prices: Object.assign(prices, prices),
batches: Object.assign(batches, batches),
forms: Object.assign(forms, forms),
training: Object.assign(training, training),
documents: Object.assign(documents, documents),
users: Object.assign(users, users),
}

export default superAdmin