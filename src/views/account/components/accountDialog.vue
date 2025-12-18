<template>
  <el-dialog :title="
      formModel.type == 'add'
        ? '新增'
        : formModel.type == 'update'
        ? '编辑'
        : '浏览'
    "
             :visible="visible"
             @close="close"
             width="70%"
             :close-on-click-modal="false"
             top="5vh">
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px"
             v-loading="showModel.loading"
             :class="{ showform: formModel.type == 'show' }">
      <el-row :gutter="20">
        <!-- <el-col :span="12">
          <el-form-item label="归属机构"
                        prop="entpid">
            <el-select clearable
                       filterable
                       placeholder="请选择归属机构"
                       style="width: 100%"
                       v-model="formModel.entpid"
                       :disabled="formModel.type == 'show'">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.entpNoOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="12">
          <el-form-item label="归属机构"
                        prop="entpid">
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        style="width: 100%"
                        :disabled="formModel.type == 'show'"
                        placeholder="请选择归属机构"
                        noChildrenText="没有数据了"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.entpid" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否为操作员"
                        prop="userrole">
            <el-radio-group v-model="formModel.userrole"
                            :disabled="formModel.type == 'show'">
              <el-radio label="02">是</el-radio>
              <el-radio label="01">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="用户角色"
                        prop="userroles">
            <el-select clearable
                       filterable
                       multiple
                       placeholder="请选择用户角色"
                       style="width: 100%"
                       v-model="formModel.userroles"
                       :disabled="formModel.type == 'show'">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.userroleOptions"
                         :disabled="item.disabled">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="用户名称"
                        prop="loginacct">
            <el-input v-model="formModel.loginacct"
                      placeholder="请输入用户名"
                      :disabled="formModel.type != 'add'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="用户姓名"
                        prop="username">
            <el-input v-model="formModel.username"
                      placeholder="请输入用户姓名"
                      :disabled="formModel.type == 'show'"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号码"
                        prop="usercell">
            <el-input placeholder="请输入手机号码"
                      v-model="formModel.usercell"
                      :disabled="formModel.type == 'show'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="邮箱"
                        prop="useremail">
            <el-input placeholder="请输入邮箱"
                      v-model="formModel.useremail"
                      :disabled="formModel.type == 'show'"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="性别"
                        prop="sex">
            <el-radio-group v-model="formModel.sex"
                            :disabled="formModel.type == 'show'">
              <el-radio label="0">男</el-radio>
              <el-radio label="1">女</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="status"
                        v-if="formModel.type!='add'">
            <el-radio-group v-model="formModel.status"
                            :disabled="formModel.type == 'show'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('formModel')"
                 v-if="formModel.type == 'add'"
                 :disabled="showModel.loading">重置
      </el-button>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 v-if="formModel.type != 'show'"
                 :disabled="showModel.loading">保存
      </el-button>
      <el-button type="primary"
                 @click="formEdit"
                 v-if="formModel.type == 'show'"
                 :disabled="showModel.loading">编辑
      </el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import XEUtils from "xe-utils";
import { getEntpNoLst, getCommonRoleList } from "@/utils/commonRequests";
import { getEntpList } from "@/api/account";
import { addUser, getUserDetail, updateUserInfo } from "@/api/user";
import { paramsToFormData } from "@/utils/tools";
import { getEntpNo } from "@/api/commonApi"
import store from "@/store";
import router from "@/router";
import md5 from "js-md5";
import Treeselect from '@riophae/vue-treeselect'

export default {
  name: "account-dialog",
  props: {
    uid: {
      type: String,
      default () {
        return "0";
      },
    },
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    newentpno: {
      type: String,
      default () {
        return "0";
      },
    },
    oriangeRow: {                                // add by csm 20240118
      type: Object
    }
  },
  components: { Treeselect },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        // 模态框显示
        await this.$nextTick();
        this.resetForm("formModel");
        this.datalist = [{
          id: '',
          label: '',
          children: []
        }]
        await this.getEntpNo();
        await this.getOrgList();
        if (this.uid != 0) {
          // 浏览
          this.formModel.type = "show";
          this.getInfo(this.uid);
        } else {
          // 新增
          this.formModel.type = "add";
          this.formModel.entpid = this.newentpno
        }
      }
    },
  },
  data () {
    return {
      formModel: {
        type: "add",
        loginacct: "",
        username: "",
        usercell: "",
        // userrole: "00",
        userroles: [],
        useremail: "",
        entpid: null,
        status: "0",
        remark: "",
        sex: "0",
        // hidephone: "0",
        // hidecontent: "0",
        usertype: "02",
        passwd: md5("123456a"),
        repasswd: md5("123456a"),
        userrole: '01'
      },
      rules: {
        loginacct: [
          { required: true, message: "请输入用户名", trigger: "blur" },
          { min: 1, max: 20, message: "请输入1~20个字符", trigger: "blur" },
          {
            pattern: /^[a-zA-Z0-9_]+$/,
            message: "只能输入英文数字和下划线",
            trigger: "blur",
          },
        ],
        username: [
          { required: true, message: "请输入用户姓名", trigger: "blur" },
          { min: 1, max: 32, message: "请输入1~32个字符", trigger: "blur" },
        ],
        userroles: [
          { required: true, message: "请选择用户角色", trigger: "change" },
        ],
        usercell: [
          {
            pattern: /^1[3456789]\d{9}$/,
            message: "请输入正确的手机号！",
            trigger: "blur",
          },
          { min: 1, max: 16, message: "请输入1~16个字符", trigger: "blur" },
        ],
        entpid: [
          { required: true, message: "请选择归属机构", trigger: "change" },
        ],
        useremail: [{ type: "email", message: "请输入正确的邮箱" }],
      },
      showModel: {
        loading: false,
        entpNoOptions: [],
        userroleOptions: [],
      },
      datalist: [{
        id: '',
        label: '',
        children: []
      }],
      //如果机构下面没有内容的话去除下拉图标以及样式  add by zhy 20231031
      normalizer: (node) => {
        return {
          id: node.entpid,
          label: node.label,
          children: node.children && node.children.length > 0 ? node.children : 0,
        }
        // return {
        //   children: node.children && node.children.length > 0 ? node.children : 0,
        // }
      },
      entpnoList: []
    };
  },
  mounted () {
    this.getUserRoleList();
  },
  methods: {
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    // 编辑
    formEdit () {
      this.formModel.type = "update";
    },
    // 重置form
    resetForm (formName) {
      if (this.$refs[formName]) {
        this.$refs[formName].resetFields();
      }
    },
    // 提交表单
    async submitForm (formName) {
      // this.showModel.loading = true;
      // 组件自带的表单验证
      const { valid, object } = await new Promise((resolve) =>
        this.$refs[formName].validate((valid, object) =>
          resolve({ valid, object })
        )
      );
      if (!valid) {
        let errStr = "验证错误！";
        for (let index in object) {
          errStr += object[index][0].message;
          break;
        }
        this.$message.error(errStr);
        this.showModel.loading = false;
        return;
      }
      for (var i = 0; i < this.entpnoList.length; i++) {
        if (this.entpnoList[i].entpid == this.formModel.entpid) {
          if (this.entpnoList[i].entptype == '0') { // 判断是否为总行机构
            if (this.formModel.userrole == '01') { //判断是否为操作员
              if (this.formModel.type == "add") {
                await this.addInfo();
              } else {
                await this.updateInfo();
              }
            } else {
              this.$message.error('总行机构下的登录用户不可为操作员角色！')
              return false;
            }
          } else {
            if (this.formModel.type == "add") {
              await this.addInfo();
            } else {
              await this.updateInfo();
            }
          }
        }
      }

    },
    // 获取单条信息
    async getInfo (uid) {
      this.showModel.loading = true;
      // const res = await this.$request({
      //   url: "/Users/getUserDetail",
      //   method: "post",
      //   params: { uuid: uid },
      // });
      const res = await getUserDetail({ uuid: uid });
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        this.formModel.loginacct = res.loginacct;
        this.formModel.username = res.username;
        this.formModel.usercell = res.phone;
        this.formModel.useremail = res.email;
        this.formModel.userrole = res.userrole;
        this.formModel.userroles = res.userroles.split(",");
        this.formModel.entpid = res.entpid;
        this.formModel.status = res.status;
        this.formModel.remark = res.remark;
        this.formModel.sex = res.sex;
        // this.formModel.hidecontent = res.hidecontent;
        // this.formModel.hidephone = res.hidephone;
        this.formModel.usertype = res.usertype;
      }
      // else {
      //   this.$message.error(res.rspmsg);
      // }
      this.showModel.loading = false;
    },
    // 新增信息
    async addInfo () {
      this.showModel.loading = true;
      this.formModel.userroles = [this.formModel.userroles.join(",")];
      const res = await addUser(paramsToFormData(this.formModel));
      if (res.rspcode === "00000") {
        this.showModel.loading = false;
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        this.$emit("passwords");
        this.$emit("get-entpuserlist", { row: this.oriangeRow });
      }
      this.showModel.loading = false;
      // else {
      //   this.formModel.userroles = this.formModel.userroles.split(',');
      // }
    },
    // 更新信息
    async updateInfo () {
      this.showModel.loading = true;
      // this.formModel.userroles = this.formModel.userroles.join(",");
      // let params = { ...this.formModel };
      // params.uuid = this.uid;
      // const data = paramsToFormData(params);
      // const res = await updateUserInfo(data);
      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }
      formData.append("phone", this.formModel.usercell);
      formData.append("email", this.formModel.useremail);
      formData.append("userroles", this.formModel.userroles.join(","));
      formData.append("uuid", this.uid);
      const res = await updateUserInfo(formData);
      if (res.rspcode === "00000") {
        await this.getMenu();
        this.showModel.loading = false;
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        console.log('dialog', this.formModel);
        this.$emit("get-entpuserlist", { row: this.oriangeRow });
        // this.showModel.loading = false;
        // this.$emit("update:visible", false);
        // return;
      }
      this.showModel.loading = false;
    },
    // 获取机构列表
    async getOrgList () {
      // this.showModel.entpNoOptions = await getEntpNoLst();
      await getEntpList().then(res => {
        this.entpnoList = res.data
        // this.showModel.entpNoOptions = res
        if (this.uid == '0') {
          const matchingItems = []
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index]
            if (item.status == '0') {
              if (this.datalist[0].entpid == item.pentpno || !item.pentpno && this.datalist[0].entpid !== item.entpid) {
                item.children = []
                item.id = item.entpid
                item.label = item.entpid + '-' + item.entpname
                this.datalist[0].children.push(item)
              } else {
                matchingItems.push(item)
              }
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index]
            for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
              const el = this.datalist[0].children[ex]
              if (el.entpid == item.pentpno && el.status == '0') {
                item.children = []
                item.id = item.entpid
                item.label = item.entpid + '-' + item.entpname
                el.children.push(item)
              }
            }
          }
        } else {
          const matchingItems = []
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            if (this.datalist[0].entpid == item.pentpno || !item.pentpno && this.datalist[0].entpid !== item.entpid) {
              item.children = []
              item.id = item.entpid
              item.label = status + item.entpid + '-' + item.entpname
              this.datalist[0].children.push(item)
            } else {
              matchingItems.push(item)
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
              const el = this.datalist[0].children[ex]
              if (el.entpid == item.pentpno) {
                item.children = []
                item.id = item.entpid
                item.label = status + item.entpid + '-' + item.entpname
                el.children.push(item)
              }
            }
          }
        }
      })
    },
    //获取子组件列表
    async getEntpNo () {
      this.showModel.loading = true;
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
        this.showModel.loading = false;
      })
    },
    // 获取用户角色
    async getUserRoleList () {
      this.showModel.userroleOptions = await getCommonRoleList();
    },
    // 获取当前用户的目录
    async getMenu () {
      const accessRoutes = await store.dispatch(
        "permission/generateRoutes",
        null
      );
      router.addRoutes(accessRoutes);
    },
  },
};
</script>
<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}

>>> .el-dialog__footer {
  padding-top: 0;
}
</style>
