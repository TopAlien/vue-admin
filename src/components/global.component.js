import ProTable from './ProTable/index.vue'
import SearchBox from './SearchBox/index.vue'
import ModalFooter from './ModalFooter/index.vue'

export default {
  install(app) {
    app.component('ProTable', ProTable)
    app.component('SearchBox', SearchBox)
    app.component('ModalFooter', ModalFooter)
  }
}
