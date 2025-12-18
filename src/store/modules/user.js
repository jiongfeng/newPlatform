import {login, logout, getInfo, getCurrentUserInfo} from '@/api/user'
import {getToken, setToken, removeToken} from '@/utils/auth'
import router, {resetRouter} from '@/router'
import generateRoles from "@/utils/roles";
import store from "@/store";

const state = {
  uid:'',
  token: getToken(),
  name: '',
  avatar: '',
  phone:'',
  loginacct:'',
  introduction: '',
  roles: [],
  userid:'',
  agentid:'',
  userrole:''
}

const mutations = {
  SET_UID: (state, uid) => {
    state.uid = uid
  },
  SET_USERID:(state,userid) => {
    state.userid = userid
  },
  SET_AGENTID:(state,agentid) => {
    state.agentid = agentid
  },
  SET_USERROLE:(state,userrole) => {
    state.userrole = userrole
  },
  SET_TOKEN: (state, token) => {
    state.token = token
  },

  SET_INTRODUCTION: (state, introduction) => {
    state.introduction = introduction
  },
  SET_NAME: (state, name) => {
    state.name = name
  },
  SET_AVATAR: (state, avatar) => {
    state.avatar = avatar
  },
  SET_PHONE: (state, phone) => {
    state.phone = phone
  },
  SET_LOGINACCT: (state, loginacct) => {
    state.loginacct = loginacct
  },
  SET_ROLES: (state, roles) => {
    state.roles = roles
  }
}

const actions = {
  // user login
  login({commit}, token) {

    commit('SET_TOKEN', token)
    setToken(token)


  },

  // get user info
  getCurrentUserInfo({commit, state}) {
    return new Promise((resolve, reject) => {
      getCurrentUserInfo(state.token).then(response => {
        let {uid, uname, avatar, companyname,phone,loginacct,userid,agentid,userrole} = response
        // // roles must be a non-empty array
        // if (!roles || roles.length <= 0) {
        //   reject('getInfo: roles must be a non-null array!')
        // }
        // if (null===avatar||avatar.length<1){
        //   avatar="https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif?imageView2/1/w/80/h/80"
        // }
        const res = {
          roles: ['admin'],
          name: uname,
          avatar: avatar,
          phone:phone,
          loginacct:loginacct,
          introduction: companyname,
          uid:uid,
          userid:userid,
          agentid:agentid,
          userrole:userrole
        }
        commit('SET_ROLES', ['admin'])
        commit('SET_NAME', uname)
        commit('SET_AVATAR', avatar)
        commit('SET_AGENTID', agentid)
        commit('SET_USERROLE', userrole)
        commit('SET_PHONE', phone)
        commit('SET_LOGINACCT', loginacct)
        commit('SET_INTRODUCTION', companyname)
        commit('SET_UID',uid)
        commit('SET_USERID',userid)
        resolve(res)
      }).catch(error => {
        reject(error)
      })
    })
  },

  // user logout
  logout({commit, state, dispatch}) {
    return new Promise((resolve, reject) => {
      commit('SET_TOKEN', '')
      commit('SET_UID','')
      commit('SET_USERID','')
      commit('SET_ROLES', [])
      removeToken()
      resetRouter()
      // reset visited views and cached views
      // to fixed https://github.com/PanJiaChen/vue-element-admin/issues/2485
      dispatch('tagsView/delAllViews', null, {root: true})

      resolve()
    })
  },

  // remove token
  resetToken({commit}) {
    return new Promise(resolve => {
      commit('SET_TOKEN', '')
      commit('SET_UID','')
      commit('SET_USERID','')
      commit('SET_ROLES', [])
      removeToken()
      resolve()
    })
  },

}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
