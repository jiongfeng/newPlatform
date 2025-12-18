<!--通道发送失败短信条件重发/取消弹窗 add by wcy 20221125-->
<template>
  <el-dialog :title="this.type == 'cncl' ? '条件取消' : '条件重发'"
             :visible="visible"
             @close="close"
             :close-on-click-modal="false"
             width="35%">
    <el-form label-width="100px">
      <el-row>
        <!-- <el-col :span="24">
          <el-form-item label="短信账号">
            <el-select v-model="formModel.custno"
                       filterable
                       clearable
                       placeholder="请选择">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="24">
          <el-form-item label="发送机构"
                        class="sendentpnos">
            <!-- <el-select v-model="formModel.Branch"
                       filterable
                       clearable
                       size="small"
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
                        size="mini"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        style="font-size: 12px;width: 80%"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.Branch" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="原发送通道"
                        v-if="this.type == 'resend'">
            <el-select v-model="formModel.rsndchannel"
                       filterable
                       clearable
                       size="small"
                       placeholder="请选择"
                       @change="channelChange">
              <el-option v-for="item in channelListOptions"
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
          <el-form-item label="新发送通道"
                        v-if="newSndChannelListOptions.length != 0">
            <el-select v-model="formModel.sndchnl"
                       filterable
                       clearable
                       size="small"
                       placeholder="请选择">
              <el-option v-for="item in newSndChannelListOptions"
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
          <el-form-item label="发送通道"
                        v-if="this.type == 'cncl'">
            <el-select v-model="formModel.cnclchannel"
                       filterable
                       clearable
                       size="small"
                       placeholder="请选择">
              <el-option v-for="item in channelListOptions"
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
          <el-form-item label="手机号">
            <el-input v-model="formModel.mobile"
                      size="small"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="签名">
            <el-input v-model="formModel.sign"
                      placeholder="无需包含【】"
                      size="small"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="短信内容">
            <el-input type="textarea"
                      v-model="formModel.content"
                      size="small"
                      placeholder="最多输入128个字符"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-form-item label="">
            <div style="display: flex;align-items: center;">
              <!--短信内容反选，用于筛选功能 add by wcy 20221213-->
              <el-checkbox v-model="formModel.InvtCont"
                           true-label="1"
                           false-label="0"
                           :disabled="!formModel.content">反选</el-checkbox>
              <el-tooltip class="item"
                          effect="dark"
                          content="除输入的内容之外的短信"
                          placement="top-start"
                          circle>
                <span style="width: 20px;height: 20px;border-radius: 50%;background-color: #23c6c8;display: flex;justify-content: center;align-items: center;color: white;margin-left: 10px;">?</span>
              </el-tooltip>
            </div>

          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="失败码"
                        prop="rspcode">
            <el-input v-model="formModel.rspcode"
                      size="small"
                      style="width: 70%"></el-input>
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
                            size="small"
                            style="width: 70%"
                            placeholder="选择日期范围"></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <br />
      <el-row>
        <el-button @click="close"
                   style="float: right;margin-left: 10px;">
          关闭
        </el-button>
        <el-button style="float: right"
                   type="primary"
                   v-if="this.type == 'resend'"
                   @click="batresend">重发</el-button>
        <el-button style="float: right"
                   type="primary"
                   v-if="this.type == 'cncl'"
                   @click="batcncl">取消并推送报告</el-button>
      </el-row>
      <br />
    </el-form>
  </el-dialog>
</template>

<script>
import { getEntpNoLst } from "@/utils/commonRequests";
import { getuserinfo, reqNewSndChannelList } from "@/api/SMSquery";
import { paramsToFormData } from "@/utils/tools";
import { callFuncPost, getChnlNoLst } from "@/api/commonApi";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi";

export default {
  name: "conditionsndfail-dialog",
  components: {
    Treeselect
  },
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
    SendDateRange: {                                // add by csm 20240122    接收父组件传过来的日期
      default () {
        return [new Date(), new Date()]
      }
    }
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.formModel = {
          custno: "",
          rsndchannel: "",
          sndchnl: "",
          cnclchannel: "",
          mobile: "",
          sign: "",
          content: "",
          rspcode: "",
          InvtCont: '0',
          Branch: null, // 发送机构 add by zhy 20230714
        };
        this.daterange = this.SendDateRange
        this.channelListOptions = []
        await this.getEntpNo();
        await this.getOrgList();
        await this.GetChnlNoLst();
        await this.Getmyusername(); //获取操作用户
      }
    },
  },
  data () {
    return {
      formModel: {
        custno: "",
        rsndchannel: "",
        sndchnl: "",
        cnclchannel: "",
        mobile: "",
        sign: "",
        content: "",
        rspcode: "",
        InvtCont: '0',//短信内容反选 add by wcy 20221213
        Branch: null, // 发送机构 add by zhy 20230714
      },
      daterange: [],
      customerListOptions: [],
      channelListOptions: [],
      newSndChannelListOptions: [],
      DealUser: "",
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
  async mounted () {
    // await this.GetCustNoList();
    this.daterange = this.SendDateRange
  },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取操作用户
    async Getmyusername () {
      const res = await getuserinfo();
      this.DealUser = res.uname;
    },
    //获取短信账号列表
    // async GetCustNoList () {
    //   const list = await getCustNoList();
    //   this.customerListOptions = list;
    // },
    // 获取机构列表
    async getOrgList () {
      await getEntpList().then(res => {
        this.customerListOptions = res.data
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
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
      })
    },
    //获取通道列表
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        this.channelListOptions.push({
          value: data[i].chnlno,
          label: data[i].chnlno + "-" + data[i].chnlname,
        });
      }
    },
    //通道选择变更事件
    async channelChange () {
      this.newSndChannelListOptions = [];

      // 如果去除选择
      if (this.formModel.channel == "") {
        this.formModel.sndchnl = "";
      }
      else {
        //获取新发送通道列表
        let params = {};
        params.chnlno = this.formModel.rsndchannel
        const res = await reqNewSndChannelList(paramsToFormData(params))
        if (res.rspcode == "00000") {
          let data = res.data;
          for (let i = 0; i < data.length; i++) {
            let option = { value: data[i].chnlno, label: data[i].chnlno + "-" + data[i].chnlname };
            this.newSndChannelListOptions.push(option);
          }
        }
        // 判断原通道是否在可用列表
        let found = 0;
        for (let i = 0; i < this.newSndChannelListOptions.length; i++) {
          if (this.newSndChannelListOptions[i].value === this.formModel.channel) {
            found = 1;   // 在列表中
            break;      // 跳出循环
          }
        }
        if (found == 1) {
          /*原通道在将原发送通道的值赋值给新发送通道*/
          this.formModel.sndchnl = this.formModel.channel;
        } else {
          this.formModel.sndchnl = "";
        }
      }
    },
    //重发
    async batresend () {
      let params = {}
      params.TrxCode = "chkBatResnd";
      params.BgDate = this.daterange[0].format("Ymd");
      params.EdDate = this.daterange[1].format("Ymd");
      params.DealUser = this.DealUser;

      // if (this.formModel.custno) {
      //   params.CustNo = this.formModel.custno;
      // }
      if (this.formModel.Branch) {
        params.Branch = this.formModel.Branch;
      }

      if (this.formModel.InvtCont) {
        params.InvtCont = this.formModel.InvtCont;
      }
      if (this.formModel.rsndchannel) {
        params.ChnlNo = this.formModel.rsndchannel;
        if (!this.formModel.sndchnl || this.formModel.sndchnl == "") {
          this.$message.error("错误，发送通道未选择！");
          return;
        }
        else {
          // 判断选择的通道是否在可用列表
          let found = 0;
          for (let i = 0; i < this.newSndChannelListOptions.length; i++) {
            if (this.newSndChannelListOptions[i].value === this.formModel.sndchnl) {
              found = 1;   // 在列表中
              break;      // 跳出循环
            }
          }
          if (found != 1) {
            this.$message.error("当前通道" + this.formModel.sndchnl + ", 不在可用范围，不可选择发送！");
            return;
          }
          params.SndChnl = this.formModel.sndchnl;
        }
      }
      // if (this.formModel.mobile) {
      //   params.Phone = this.formModel.mobile;
      // }

      if (this.formModel.mobile) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.mobile)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.Phone = this.formModel.mobile;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      if (this.formModel.sign) {
        params.Sign = this.formModel.sign;
        if (params.Sign.length > 20) { // add by sys 20220802
          this.$message.error('请输入0~20个字的签名');
          return;
        }
      }
      if (this.formModel.rspcode) {
        params.RspCode = this.formModel.rspcode;
      }
      if (this.formModel.content) {
        params.Content = this.formModel.content;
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
    },
    //取消并推送报告
    async batcncl () {
      let params = {}
      params.TrxCode = "chkBatUndeliv";
      params.BgDate = this.daterange[0].format("Ymd");
      params.EdDate = this.daterange[1].format("Ymd");
      params.DealUser = this.DealUser;
      if (this.formModel.Branch) {
        params.Branch = this.formModel.Branch;
      }
      if (this.formModel.cnclchannel) {
        params.ChnlNo = this.formModel.cnclchannel;
      }
      // if (this.formModel.mobile) {
      //   params.Phone = this.formModel.mobile;
      // }
      if (this.formModel.mobile) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.mobile)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.Phone = this.formModel.mobile;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      if (this.formModel.sign) {
        params.Sign = this.formModel.sign;
        if (params.Sign.length > 20) { // add by sys 20220802
          this.$message.error('请输入0~20个字的签名');
          return;
        }
      }
      if (this.formModel.rspcode) {
        params.RspCode = this.formModel.rspcode;
      }
      if (this.formModel.content) {
        params.Content = this.formModel.content;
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
    },
  },
}

</script>

</script>

<style scoped>
/deep/ .el-dialog__body {
  padding: 10px 20px;
}

/deep/ .el-form-item {
  margin-bottom: 5px;
}

/deep/.el-range-editor--medium .el-range-input {
  font-size: 10px;
}
</style>

<style>
.sendentpnos .vue-treeselect__control {
  height: 30px;
  line-height: 30px;
  margin-top: 4px;
}
.sendentpnos .vue-treeselect__placeholder,
.vue-treeselect__single-value {
  line-height: 32px;
}
</style>
