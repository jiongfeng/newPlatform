<template>
  <el-dialog :visible="visible"
             @close="close"
             width="50%"
             :close-on-click-modal="false"
             top="5vh">
    <template #title>
      <span class="el-dialog__title">
        {{ title }}<span style="color: #909399; font-size: 15px;">{{ showPMenuNm }}</span>
      </span>
    </template>
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px"
             v-loading="showModel.loading"
             :class="{'showform':showModel.type == 'show'}">
      <el-form-item label="菜单变量"
                    prop="menukey">
        <el-input v-model="formModel.menukey"
                  placeholder="请输入菜单变量"
                  :disabled="showModel.type == 'show'"
                  style="width: 80%;"></el-input>
      </el-form-item>
      <el-form-item label="菜单名称"
                    prop="menunm">
        <el-input v-model="formModel.menunm"
                  placeholder="请输入菜单名称"
                  :disabled="showModel.type == 'show'"
                  style="width: 80%;"></el-input>
      </el-form-item>
      <el-form-item label="排序"
                    prop="sort">
        <el-input-number v-model="formModel.sort"
                         step-strictly
                         :disabled="showModel.type == 'show'"
                         :min="0"
                         :max="999999999"></el-input-number>
      </el-form-item>
      <el-form-item label="备注"
                    prop="remark">
        <el-input v-model="formModel.remark"
                  :disabled="showModel.type == 'show'"
                  style="width: 80%;"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('formModel')"
                 v-if="showModel.type=='add'"
                 :disabled="showModel.loading">重置
      </el-button>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 v-if="showModel.type!='show'"
                 :disabled="showModel.loading">保存
      </el-button>
      <el-button type="primary"
                 @click="formEdit"
                 v-if="showModel.type=='show'"
                 :disabled="showModel.loading">编辑
      </el-button>
      <el-button @click="close">
                关闭
              </el-button>
    </template>
  </el-dialog>
</template>

<script>
// import XEUtils from "xe-utils";  疑似没在使用 add by zhy 20230814
import { paramsToFormData } from '@/utils/tools'
import { addMenu, getMenuDetail, updateMenu } from "@/api/role";
// import { getRoutes } from "@/api/role";疑似没在使用 add by zhy 20230814
// import { generateArray2Tree, generateMyRoutes } from "@/utils/menu";  疑似没在使用 add by zhy 20230814
import store from "@/store";
import router from "@/router";

export default {
  name: "menu-dialog",
  props: {
    // 0-新增 具体编号-节点编辑
    menuid: {
      type: String,
      default () {
        return "0";
      },
    },
    // ""-根节点 具体编号-具体节点
    pmenuid: {
      type: String,
      default () {
        return "";
      },
    },
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.resetForm("formModel");
        this.getPInfo(this.pmenuid);
        if (this.menuid != 0) {
          this.showModel.type = "show";
          this.getInfo(this.menuid);
        } else {
          this.showModel.type = "add";
        }
      }
    },
  },
  computed: {
    // 显示弹框标题
    title () {
      if (this.showModel.type == "add") {
        return "新增";
      } else if (this.showModel.type == "update") {
        return "编辑";
      } else if (this.showModel.type == "show") {
        return "浏览";
      }
    },
    // 显示父节点名称
    showPMenuNm () {
      if (this.showModel.pmenunm) {
        return `（一级菜单为${this.showModel.pmenunm}）`;
      } else if (this.menuid == '0') {
        return ``;
      }
    },
  },
  data () {
    return {
      formModel: {
        menukey: "",
        menunm: "",
        sort: "",
        remark: "",
      },
      rules: {
        menukey: [
          { required: true, message: "请输入菜单变量", trigger: "blur" },
          { min: 0, max: 16, message: "请输入1~16个字符", trigger: "blur" },
        ],
        menunm: [
          { required: true, message: "请输入菜单名称", trigger: "blur" },
          { min: 0, max: 127, message: "请输入1~127个字符", trigger: "blur" },
        ],
        remark: [
          { min: 0, max: 255, message: "请输入1~255个字符", trigger: "blur" },
        ],
      },
      showModel: {
        type: "show",
        loading: false,
        pmenunm: "",
      },
    };
  },
  mounted () {
  },
  methods: {
    // 编辑
    formEdit () {
      this.showModel.type = "update";
    },
    // 重置form
    resetForm (formName) {
      if (this.$refs[formName]) {
        this.$refs[formName].resetFields();
        if (!this.pmenuid) {
          this.showModel.pmenunm = "";
        }
      }
    },
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    // 获取单条信息
    async getInfo (menuid) {
      this.showModel.loading = true;
      const res = await getMenuDetail({
        menuid: menuid
      });
      if (res.rspcode === "00000") {
        this.formModel.menukey = res.menukey;
        this.formModel.menunm = res.menunm;
        this.formModel.sort = parseInt(res.sort);
        this.formModel.remark = res.remark;
      }
      this.showModel.loading = false;
    },
    // 获取父节点信息
    async getPInfo (pmenuid) {
      if (!pmenuid) return;
      const res = await getMenuDetail({
        menuid: pmenuid
      });
      if (res.rspcode === "00000") {
        this.showModel.pmenunm = res.menunm;
      }
    },
    // 提交表单
    async submitForm (formName) {
      this.showModel.loading = true;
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
      if (this.showModel.type == "add") {
        await this.addMenu();
      } else {
        await this.updateMenu();
      }

      this.showModel.loading = false;
    },
    // 新增菜单
    async addMenu () {
      // const res = await this.$request({
      //   type: "POST",
      //   url: "/Menu/addMenu",
      //   params: {...this.formModel, pmenuid: this.pmenuid},
      // });
      const res = await addMenu(paramsToFormData({ ...this.formModel, pmenuid: this.pmenuid }));
      if (res.rspcode === "00000") {
        this.$message.success("新增菜单权限成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    // 更新菜单
    async updateMenu () {
      // const res = await this.$request({
      //   type: "POST",
      //   url: "/Menu/updateMenu",
      //   params: {
      //     ...this.formModel,
      //     menuid: this.menuid,
      //     pmenuid: this.pmenuid,
      //   },
      // });
      const res = await updateMenu({
        ...this.formModel,
        menuid: this.menuid,
        pmenuid: this.pmenuid,
      })
      if (res.rspcode === "00000") {
        this.$message.success("保存菜单权限成功");
        await this.getMenu();
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    // 获取当前用户的目录
    async getMenu () {
      const accessRoutes = await store.dispatch('permission/generateRoutes', null)
      router.addRoutes(accessRoutes)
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
