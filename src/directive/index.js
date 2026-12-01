import auth from './has-auth.js'
import loading from './loading.js'
import lazyImg from './lazy-img.js'

const directives = {
  auth,
  loading,
  lazyImg
}

export default {
  install(app) {
    Object.keys(directives).forEach((key) => {
      app.directive(key, directives[key])
    })
  }
}
