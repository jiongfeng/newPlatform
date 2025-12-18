/**
 00 - 平台管理员
 01 - 代理商管理员
 02 - 代理商成员账号
 21 - 监控系统用户
 41 - 外部系统用户
 * @param role
 */
function generateRoles(role) {
  switch (role) {
    case '00':
      return 'admin';
    case '01':
      return 'agentAdmin';
    case '02':
      return 'agentMember';
    case '21':
      return 'monitorUser';
    case '41':
      return 'externalUser';
    default:
      return 'unKnown'
  }
}
export default generateRoles
