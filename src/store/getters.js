const getters = {
  sidebar: state => state.app.sidebar,
  language: state => state.app.language,
  size: state => state.app.size,
  device: state => state.app.device,
  version: state => state.app.version,
  visitedViews: state => state.tagsView.visitedViews,
  cachedViews: state => state.tagsView.cachedViews,
  uid:state => state.user.uid,
  userid:state => state.user.userid,
  token: state => state.user.token,
  avatar: state => state.user.avatar,
  phone: state => state.user.phone,
  loginacct: state => state.user.loginacct,
  name: state => state.user.name,
  introduction: state => state.user.introduction,
  roles: state => state.user.roles,
  permission_routes: state => state.permission.routes,
  errorLogs: state => state.errorLog.logs,
  agentid: state => state.user.agentid,
  userrole: state => state.user.userrole
}
export default getters
