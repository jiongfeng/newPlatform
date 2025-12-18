<template>
  <el-dialog :title="
      this.formModel.type == 'add'
        ? '新增机构信息'
        : this.formModel.type == 'update'
        ? '编辑机构信息'
        : '浏览机构信息'
    "
             :visible="visible"
             @close="close"
             top="5vh"
             custom-class="agent-dialog"
             :close-on-click-modal="false">
    <!-- 表单内容 -->
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px"
             class="agent-ruleForm"
             v-loading="showModel.loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="机构编号"
                        prop="entpno">
            <el-input v-model="formModel.entpno"
                      :disabled="formModel.type !== 'add'"></el-input>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="12">
          <el-form-item label="上级机构"
                        prop="pentpno">
            <el-select v-model="formModel.pentpno"
                       filterable
                       placeholder="请选择"
                       :disabled="formModel.type == 'readOnly' || id == 'E0001'"
                       style="width: 100%">
              <el-option v-for="item in showModel.entpList"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->

        <!-- 修改上级机构 add by zhy 20231031 -->
        <el-col :span="12">
          <el-form-item label="上级机构"
                        prop="pentpno">
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        :disabled="formModel.type == 'readOnly' || id == 'E0001'"
                        placeholder="请选择上级机构"
                        noChildrenText="没有数据了"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.pentpno" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="机构名称"
                        prop="entpname">
            <el-input v-model="formModel.entpname"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="证照编号"
                        prop="regcode">
            <el-input v-model="formModel.regcode"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="机构类型"
                        prop="entptype">
            <el-select v-model="formModel.entptype"
                       filterable
                       placeholder="请选择"
                       :disabled="formModel.type == 'readOnly' || id == 'E0001'"
                       style="width: 100%">
              <el-option v-for="item in entptypeList"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="短信账号"
                        prop="custno">
            <el-select v-model="formModel.custno"
                       filterable
                       placeholder="请选择"
                       :disabled="formModel.type == 'readOnly'"
                       style="width: 100%">
              <el-option v-for="item in custnoLst"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="法人代表"
                        prop="legalname">
            <el-input v-model="formModel.legalname"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="简称"
                        prop="shortname">
            <el-input v-model="formModel.shortname"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="地址"
                        prop="address">
            <el-input v-model="formModel.address"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系人"
                        prop="contact">
            <el-input v-model="formModel.contact"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="电话"
                        prop="phone">
            <el-input v-model="formModel.phone"
                      :disabled="formModel.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="12">
          <el-form-item label="账户余额" prop="">
            <el-input v-model="formModel.balance" disabled></el-input>
          </el-form-item>
        </el-col> -->
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="status"
                        class="col-sm-6 col-md-6 col-xs-12">
            <el-radio-group v-model="formModel.status"
                            :disabled="formModel.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <!-- 底下的按钮 -->
    <template #footer>
      <el-button @click="resetForm('formModel')"
                 v-if="formModel.type == 'add'"
                 :disabled="showModel.loading">重置</el-button>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 v-if="formModel.type != 'readOnly'"
                 :disabled="showModel.loading">保存</el-button>
      <el-button type="primary"
                 @click="formEdit()"
                 v-if="formModel.type == 'readOnly'"
                 :disabled="showModel.loading">编辑</el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>

  </el-dialog>

</template>

<script>
import { addinfo, getEntpInfo, updateinfo } from "@/api/account";
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi";
// import { getagentList } from "@/api/account"; 疑似没在使用 add by zhy 20230814
// import { getCommonEntpNoLst } from "@/api/commonApi"; 疑似没在使用 add by zhy 20230814
import { getEntpNoLst, getCustNoList } from "@/utils/commonRequests";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'

export default {
  name: "agent-dialog",
  props: {
    // 弹框的id
    id: {
      type: String,
      default () {
        return "0";
      },
    },
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    // 上级机构
    pentpid: {
      type: String,
      default () {
        return "0";
      },
    },
    originalData: {                                // add by csm 20240118
      type: Object
    }
  },
  components: { Treeselect },
  watch: {
    // 弹框显示、关闭时的操作
    async visible (value, oldVal) {
      if (value) {
        // 模态框显示
        this.resetForm("formModel");
        this.datalist = [{
          id: '',
          label: '',
          children: []
        }]
        // 获取代理商列表
        await this.getEntpNo();
        await this.getEntpList();
        if (this.id != 0) {
          // 详情
          this.formModel.type = "readOnly";
          this.getInfo(this.id);
        } else {
          // 新增
          this.formModel.type = "add";
          if (this.pentpid) {
            this.formModel.pentpno = this.pentpid;
          } else {
            this.formModel.pentpno = null;
          }
        }
        this.GetCustNoList();
      }
    },
  },
  data () {
    return {
      formModel: {
        // 表单
        entpno: "",
        pentpno: null,
        entpname: "",
        regcode: "",
        legalname: "",
        shortname: "",
        address: "",
        contact: "",
        phone: "",
        status: "0",
        type: "readOnly", // readOnly-浏览 update-编辑 add-新增
        pentpname: "",
        // balance: "0",
        entptype: "", //机构类型 add by wcy 20230821
        custno: "", //关联账号 add by wcy 20230821
      },
      rules: {
        // 表单验证
        pentpno: [
          { required: true, message: "请选择上级机构", trigger: "change" },
        ],
        entpname: [
          { required: true, message: "请输入机构名称", trigger: "blur" },
          { min: 0, max: 255, message: "请输入1~255个字符", trigger: "blur" },
        ],
        shortname: [
          { required: true, message: "请输入简称", trigger: "blur" },  //取消必填 edit by wcy 20230918
          { min: 0, max: 63, message: "请输入1~63个字符", trigger: "blur" },
        ],
        phone: [
          // { required: true, message: "请输入电话", trigger: "blur" },   //取消必填 edit by wcy 20230918
          { min: 0, max: 32, message: "请输入1~32个字符", trigger: "blur" },
          {
            pattern: /^1[3456789]\d{9}$/,
            message: "请输入正确的手机号码",
            trigger: "blur",
          },
        ],
        contact: [
          // { required: true, message: "请输入联系人", trigger: "blur" },    //取消必填 edit by wcy 20230918
          { min: 0, max: 127, message: "请输入1~127个字符", trigger: "blur" },
        ],
        address: [
          { min: 0, max: 50, message: "请输入1~50个字符", trigger: "blur" },
        ],
        regcode: [
          { min: 0, max: 127, message: "请输入1~127个字符", trigger: "blur" },
          {
            pattern: /^[A-Za-z0-9]+$/,
            message: "请输入数字与英文",
            trigger: "blur",
          },
        ],
        legalname: [
          { min: 0, max: 127, message: "请输入1~127个字符", trigger: "blur" },
        ],
        entptype: [
          { required: true, message: "请选择机构类型", trigger: "change" },
        ],
        entpno: [
          { required: true, message: "请输入机构编号", trigger: "blur" },
        ],
        custno: [
          { required: true, message: "请选择关联短信账号", trigger: "change" },
        ]
      },
      showModel: {
        entpList: [], // 机构列表
        loading: false, // 弹框是否加载中
      },
      entptypeList: [
        { value: "0", label: "总行机构" },
        { value: "1", label: "法人机构" },
        { value: "2", label: "村镇银行" },
        { value: "3", label: "其他机构" },
        { value: "4", label: "网点机构" },
      ],
      custnoLst: [],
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
    }
  },
  methods: {
    // 编辑按钮事件
    formEdit () {
      this.formModel.type = "update";
    },
    /*提交表单*/
    async submitForm (formName) {
      this.showModel.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        if (this.formModel.type == "add") {
          await this.addInfo();
        } else {
          await this.updateInfo();
        }
      } else {
        this.$message.error("验证错误！");
      }
      this.showModel.loading = false;
    },
    /* 获取企业列表 */
    async getEntpList () {
      this.showModel.loading = true;
      await getEntpList().then(res => {
        if (this.id == '0') {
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
      this.showModel.loading = false;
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
    /* 获取单条信息 */
    async getInfo (id) {
      this.showModel.loading = true;
      const formData = new FormData();
      formData.append("entpno", id);
      await getEntpInfo(formData)
        .then(async (res) => {
          /* 给Vue的Data赋值 */
          if (res.rspcode === "00000") {
            for (let p in this.formModel) {
              if (res[p]) {
                this.formModel[p] = res[p];
              }
            }
          }
          this.showModel.loading = false;
        })
        .catch((err) => {
          this.showModel.loading = false;
        });
    },
    //获取机构类型
    async getentptype (id) {
      this.showModel.loading = true;
      const formData = new FormData();
      formData.append("entpno", id);
      await getEntpInfo(formData)
        .then(async (res) => {
          if (res.entptype == '0') {
            this.formModel.entptype = '1'
          } else if (res.entptype == '1') {
            this.formModel.entptype = '4'
          } else {
            this.formModel.entptype = ''
          }
        })
    },
    /*新增信息*/
    async addInfo () {
      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }
      const res = await addinfo(formData);
      if (res.rspcode == "00000") {
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
        this.$emit("get-entpmenberlist", this.originalData);              // update by csm 20240118
      }
    },
    /*更新信息*/
    async updateInfo () {
      const formData = new FormData();
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i]);
      }
      const res = await updateinfo(formData);
      if (res.rspcode == "00000") {
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
        this.$emit("get-entpmenberlist", this.originalData);              // update by csm 20240118
      }
    },
    // 获取短信账号
    async GetCustNoList () {
      const list = await getCustNoList();
      this.custnoLst = list;
    },
    /* 重置form */
    resetForm (formName) {
      if (this.$refs[formName]) {
        // this.formModel.balance = "0.00";
        this.$refs[formName].resetFields();
      }
    },
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
      this.resetForm("formModel");
    },
  },
};
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}

>>> .agent-dialog {
  width: 60%;
}

>>> @media screen and (max-width: 1100px) {
  .agent-dialog {
    width: 70%;
  }
  .agent-ruleForm {
    height: 65vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}
</style>

