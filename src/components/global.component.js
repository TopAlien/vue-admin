import ProTable from './pro-table/index.vue'
import SearchBox from './search-box/index.vue'
import ModalFooter from './modal-footer/index.vue'

export default {
  install(app) {
    app.component('pro-table', ProTable)
    app.component('search-box', SearchBox)
    app.component('modal-footer', ModalFooter)
  }
}
