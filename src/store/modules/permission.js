import {asyncRoutes, constantRoutes} from '@/router'
import {getRoutes} from "@/api/role";
import XEUtils from "xe-utils";
import Layout from '@/layout'
import {generateMyRoutes} from '@/utils/menu'


/**
 * Use meta.role to determine if the current user has permission
 * @param roles
 * @param route
 */
// function hasPermission(roles, route) {
//   if (route.meta && route.meta.roles) {
//     return roles.some(role => route.meta.roles.includes(role))
//   } else {
//     return true
//   }
// }

/**
 * Filter asynchronous routing tables by recursion
 * @param routes asyncRoutes
 * @param roles
 */
// export function filterAsyncRoutes(routes, roles) {
//   const res = []
//
//   routes.forEach(route => {
//     const tmp = { ...route }
//     if (hasPermission(roles, tmp)) {
//       if (tmp.children) {
//         tmp.children = filterAsyncRoutes(tmp.children, roles)
//       }
//       res.push(tmp)
//     }
//   })
//
//   return res
// }

const state = {
  routes: [],
  addRoutes: []
}

const mutations = {
  SET_ROUTES: (state, routes) => {
    state.addRoutes = routes
    state.routes = constantRoutes.concat(routes)
  }
}

const actions = {
  generateRoutes({commit}) {
    return new Promise(resolve => {
      getRoutes().then(res => {
        let data = res.data
        for (let i = 0; i < data.length; i++) {
          data[i].sort = Number(data[i].sort)
        }
        const submenuList = XEUtils.toArrayTree(data, {
          key: "menuid",
          parentKey: "pmenuid",
          children: "secondSubmenu",
          sortKey: "sort",
        });
        const x = generateMyRoutes(submenuList)
        x.push({
          path: '/documentation',
          component: Layout,
          redirect: 'noRedirect',
          meta: {title: '文档中心', icon: 'documentation'},
          children: [
            {
              path: 'version',
              component: () => import('@/views/permission/version'),
              name: 'version',
              meta: {title: '版本管理'}
            },
            {
              path: 'index',
              component: () => import('@/views/documentation/index'),
              name: 'Documentation',
              meta: {title: '文档页面'}
            }
          ]
        },)
        commit('SET_ROUTES', x)
        resolve(x)
      })

    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
