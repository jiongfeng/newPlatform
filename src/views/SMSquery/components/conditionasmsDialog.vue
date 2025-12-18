<!--人工审核短信条件放行/取消弹窗 add by wcy 20221125-->
<template>
  <el-dialog :title="this.type == 'cncl' ? '条件取消' : '条件放行'"
             :visible="visible"
             @close="close"
             :close-on-click-modal="false"
             width="35%">
    <el-form label-width="100px"
             :rules="rules">
      <el-row>
        <!-- <el-col :span="24">
          <el-form-item label="短信账号">
            <el-select
              v-model="formModel.CustNo"
              filterable
              clearable
              multiple
              placeholder="请选择"
            >
              <el-option
                v-for="item in customerListOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="24">
          <el-form-item label="发送机构">
            <!-- <el-select v-model="formModel.Branch"
                       filterable
                       clearable
                       style="width: 70%;"
                       placeholder="请选择">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select> -->
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        style="font-size: 12px;width: 70%;"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.Branch" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="手机号">
            <el-input v-model="formModel.Phone"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="签名">
            <el-input v-model="formModel.Sign"
                      placeholder="无需包含【】"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="短信内容">
            <el-input type="textarea"
                      v-model="formModel.Content"
                      placeholder="最多输入128个字符"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="短信标志">
            <el-input v-model="formModel.MsgId"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="等待类型"
                        required>
            <el-select v-model="formModel.WaitTp"
                       filterable
                       clearable>
              <el-option v-for="item in waittpOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="提交时间">
            <el-date-picker v-model="daterange"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            style="width: 70%"
                            placeholder="选择日期范围"></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <br />
      <el-row>
        <el-button style="float: right;margin-left: 10px;"
                   @click="close">关闭</el-button>
        <el-button style="float: right"
                   type="primary"
                   v-if="this.type == 'resend'"
                   @click="batresend">放行</el-button>
        <el-button style="float: right"
                   type="primary"
                   v-if="this.type == 'cncl'"
                   @click="batcncl">取消并推送报告</el-button>

      </el-row><br />

    </el-form>
  </el-dialog>
</template>

<script>
import { getEntpNoLst } from "@/utils/commonRequests";
import { getuserinfo } from "@/api/SMSquery";
import { paramsToFormData } from "@/utils/tools";
import { callFuncPost } from "@/api/commonApi";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"
import { getEntpList } from "@/api/account";

export default {
  name: "conditionasms-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    type: {
      type: String,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.formModel.CustNo = []; // 清空数组属性
        this.formModel.Phone = ""; // 清空字符串属性
        this.formModel.Sign = ""; // 清空字符串属性
        this.formModel.Content = ""; // 清空字符串属性
        this.formModel.WaitTp = ""; // 清空字符串属性
        // this.formModel.Branch = []; // 清空数组属性
        this.formModel.Branch = null; // 清空属性
        this.formModel.MsgId = ''
        await this.getEntpNo();
        await this.getOrgList();
        await this.Getmyusername(); //获取操作用户
      }
    },
  },
  components: {
    Treeselect
  },
  data () {
    return {
      formModel: {
        CustNo: [],
        Phone: "",
        Sign: "",
        Content: "",
        WaitTp: "",
        // Branch: [],
        Branch: null,
        MsgId: ''
      },
      customerListOptions: [],
      waittpOptions: [
        { value: "DEFCHK", label: "默认审核" },
        { value: "NOTPL", label: "未匹配短信模板" },
        { value: "FPRDT", label: "产品属性" },
        { value: "KEYWORD", label: "命中敏感词" },
        { value: "DAYLMT", label: "超日限额" },
        { value: "NoRoute", label: "无可用路由" },
        { value: "INVLDTM", label: "不在发送时间段" },
      ],
      daterange: [new Date(), new Date()],
      DealUser: "",
      rules: {
        WaitTps: [
          { required: true, message: "请选择等待类型", trigger: "change" }
        ]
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
    };
  },
  async mounted () {
    // await this.GetCustNoList();
  },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取短信账号列表
    // async GetCustNoList () {
    //   const list = await getCustNoList();
    //   this.customerListOptions = list;
    // },
    // 获取机构列表
    async getOrgList () {
      // await getEntpNoLst().then(res => {
      //   this.customerListOptions = res
      // })
      await getEntpList().then(res => {
        this.customerListOptions = res.data;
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
      })
    },
    //获取操作用户
    async Getmyusername () {
      const res = await getuserinfo();
      this.DealUser = res.uname;
    },
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
      })
    },
    //条件放行
    async batresend () {
      if (!this.formModel.WaitTp) {
        this.$message.error("请选择等待类型");
        return;
      }
      if (this.formModel.Sign.length > 20) {
        this.$message.error("请输入0~20个字的签名");
        return false;
      }
      this.$confirm("确定放行上述条件对应的短信吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          let params = {};
          params.TrxCode = "chkWaitBatSms";
          params.BgDate = this.daterange[0].format("Ymd");
          params.EdDate = this.daterange[1].format("Ymd");
          params.DealUser = this.DealUser;
          params.ChkResult = "91";
          // if (this.formModel.CustNo) {
          //   params.CustNo = this.formModel.CustNo.join();
          // }
          // if (this.formModel.Branch) {
          //   params.Branch = this.formModel.Branch.join();
          // }
          if (this.formModel.Branch) {
            params.Branch = this.formModel.Branch;
          }

          if (this.formModel.channel) {
            params.ChnlNo = this.formModel.channel;
          }
          // if (this.formModel.Phone) {
          //   params.Phone = this.formModel.Phone;
          // }
          if (this.formModel.Phone) {
            const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
            if (phonePattern.test(this.formModel.Phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
              params.Phone = this.formModel.Phone;
            } else {
              this.$message.error('请输入正确的手机号！')
              return false;
            }
          }
          if (this.formModel.Sign) {
            params.Sign = this.formModel.Sign;
          }
          if (this.formModel.MsgId) {
            params.MsgId = this.formModel.MsgId;
          }
          if (this.formModel.WaitTp) {
            params.WaitTp = this.formModel.WaitTp;
          }
          if (this.formModel.Content) {
            params.Content = this.formModel.Content;
          }
          const res = await callFuncPost(paramsToFormData(params));
          if (res.rspcode == "00000") {
            if (res.HostCode == "000000") {
              this.$message.success("操作成功");
            } else {
              this.$message.error(res.HostCode + "-" + res.HostMsg);
            }
          }
          // else {
          //   this.$message.error(res.rspcode + "-" + res.rspmsg);
          // }
          this.close();
          this.$emit("get-data");
        })
        .catch(() => {
          this.$message.info("已取消放行");
        });
    },
    //条件取消
    async batcncl () {
      let params = {};
      params.TrxCode = "chkWaitBatSms";
      params.ChkResult = "92";
      params.BgDate = this.daterange[0].format("Ymd");
      params.EdDate = this.daterange[1].format("Ymd");
      params.DealUser = this.DealUser;
      // if (this.formModel.CustNo) {
      //   params.CustNo = this.formModel.CustNo.join();
      // }
      // if (this.formModel.Branch) {
      //   params.Branch = this.formModel.Branch.join();
      // }
      if (this.formModel.Branch) {
        params.Branch = this.formModel.Branch;
      }
      if (this.formModel.channel) {
        params.ChnlNo = this.formModel.channel;
      }
      // if (this.formModel.Phone) {
      //   params.Phone = this.formModel.Phone;
      // }
      if (this.formModel.Phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.Phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.Phone = this.formModel.Phone;
        } else {
          this.$message.error('请输入正确的手机号！')
          return false;
        }
      }
      if (this.formModel.Sign) {
        params.Sign = this.formModel.Sign;
      }
      if (this.formModel.MsgId) {
        params.MsgId = this.formModel.MsgId;
      }
      if (this.formModel.WaitTp) {
        params.WaitTp = this.formModel.WaitTp;
      }
      if (this.formModel.Content) {
        params.Content = this.formModel.Content;
      }
      this.$confirm(
        "确定终止所选短信发送并向机构推送“不能送达”的状态报告吗?",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          const res = await callFuncPost(paramsToFormData(params));
          if (res.rspcode == "00000") {
            if (res.HostCode == "000000") {
              this.$message.success("操作成功");
            } else {
              this.$message.error(res.HostCode + "-" + res.HostMsg);
            }
          }
          // else {
          //   this.$message.error(res.rspcode + "-" + res.rspmsg);
          // }
          this.close();
          this.$emit("get-data");
        })
        .catch(() => {
          this.$message.info("已取消");
        });
    },
  },
};
</script>

<style scoped>
/deep/ .el-dialog__body {
  padding: 10px 20px;
}
/deep/ .el-form-item {
  margin-bottom: 5px;
}
/deep/.el-range-editor--medium .el-range-input {
  font-size: 12px;
}
</style>