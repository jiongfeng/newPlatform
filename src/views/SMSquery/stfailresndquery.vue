<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <!-- <el-col :span="8">
          <el-form-item label="短信账号：">
            <el-select v-model="formModel.custno"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 60%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="8">
          <el-form-item label="发送机构："
                        class="sendentpno">
            <!-- <el-select v-model="formModel.Branch"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 70%">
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
        <el-col :span="8">
          <el-form-item label="提交时间：">
            <el-date-picker v-model="daterange"
                            size="mini"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            style="width: 70%"
                            @change="datechange"
                            placeholder="选择日期范围"
                            :picker-options="showModel.pickerOptions"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="手机号码：">
            <el-input style="width:70%"
                      size="mini"
                      v-model="formModel.Phone"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="原通道：">
            <el-select clearable
                       filterable
                       size="mini"
                       placeholder="请选择"
                       style="width:70%;"
                       v-model="formModel.OriChnl">
              <el-option :key="item.value"
                         :label="item.value +'-'+ item.servno"
                         :value="item.value"
                         v-for="item in channelListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="目的通道：">
            <el-select clearable
                       filterable
                       size="mini"
                       placeholder="请选择"
                       style="width:70%"
                       v-model="formModel.NewChnl">
              <el-option :key="item.value"
                         :label="item.value +'-'+ item.servno"
                         :value="item.value"
                         v-for="item in channelListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="短信标识：">
            <el-input size="mini"
                      style="width:70%"
                      v-model="formModel.MsgId">
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="getDataFirstPage">
            搜索
          </el-button>
          <el-button size="mini"
                     :icon="toggleAdvanceIcon"
                     @click="toggleAdvanceSearch">
            展开
          </el-button>
        </template>
      </vxe-toolbar>
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 row-id="id"
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="XTable"
                 :export-config="{}"
                 :column-config="{ resizable: true }"
                 :tooltip-config="{ theme: 'light' }"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 empty-text="暂无数据"
                 :data="tableData"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in asmsqueueLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'TrxDate'">
            <span>{{ formartDateTimeWithWidth(row.TrxDate) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'Branch'">
            <span style="color: #1c84c6; cursor: pointer; text-align: center"
                  :title="branchchange(row.Branch)">{{ row.Branch }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'OriChnl'">
            <span v-for="(item,index) in channelListOptions"
                  :key="index">
              <span style="color:#337ab7;cursor: pointer;text-align:center;"
                    :title="item.label"
                    v-if="row.OriChnl == item.value">{{ serverchange(row.OriChnl) }}</span>
            </span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'NewChnl'">
            <span v-for="(item,index) in channelListOptions"
                  :key="index">
              <span style="color:#337ab7;cursor: pointer;text-align:center;"
                    :title="item.label"
                    v-if="row.NewChnl == item.value">{{ serverchange(row.NewChnl) }}</span>
            </span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
      <vxe-pager v-show="tablePage.totalResult>0"
                 size="mini"
                 :layouts="['Sizes', 'Total']"
                 :current-page.sync="tablePage.currentPage"
                 :page-size.sync="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>

      <vxe-pager v-show="tablePage.totalResult>0"
                 size="mini"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump' ]"
                 :current-page.sync="tablePage.currentPage"
                 :page-size.sync="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 @page-change="handlePageChange">
      </vxe-pager>
    </el-form>
    <!-- <asms-dialog ref="asmsDialog"
                 :visible.sync="asmswaitdtl.dialogFormVisible"
                 :MsgId="asmswaitdtl.MsgId" /> -->
  </div>

</template>

<script>
import { getEntpNoLst } from "@/utils/commonRequests";
import { tobesentgetlst, getChnllist } from "@/api/SMSquery";
import { paramsToFormData } from "@/utils/tools";
import asmsDialog from "./components/asmsDialog.vue";
import { getChnlNoLst } from "@/api/commonApi";
import { compare } from "@/utils/tools";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi";

export default {
  name: "stfailresndquery",
  components: { asmsDialog, Treeselect },
  computed: {
    formatDateTimebat () {
      return (data) => {
        if (data) {
          return data.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6");
        }
      }
    },
    // 更多条件的图标
    toggleAdvanceIcon () {
      if (this.advanceSearchFlag) {
        return "fa fa-chevron-circle-up";
      } else {
        return "fa fa-chevron-circle-down";
      }
    },
    serverchange () {
      const map = new Map();
      this.channelListOptions.forEach(item => {
        map.set(item.value, item.servno);
      });
      return (data) => {
        const servno = map.get(data);
        if (servno) {
          return `${data}-${servno}`;
        } else {
          return data;
        }
      }
    },
    // 发送机构格式转换 add by zhy 20230829
    branchchange () {
      const map = new Map();
      this.customerListOptions.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    }
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "",
        Status: "",
        reqno: "",
        bgtime: "",
        edtime: "",
        DealUser: '',
        MsgId: '',
        Status: '',
        Content: '',
        Phone: '',
        Sign: '',
        InChnl: '',
        Branch: null, // 发送机构 add by zhy 20230714
      },
      asmswaitdtl: {
        dialogFormVisible: false,
        MsgId: ''
      },
      advanceSearchFlag: false,
      statusLstOption: [
        { label: "接收中", value: "X" },
        { label: "待处理", value: "0" },
        { label: "处理中", value: "1" },
        { label: "已完成", value: "2" },
        { label: "FTP处理异常", value: "7" },
        { label: "异常", value: "9" },
      ],
      daterange: [],
      customerListOptions: [],
      channelListOptions: [],
      selectData: [],
      tableData: [],
      loading: false,
      asmsqueueLists: [
        { type: "checkbox", width: 40 },
        // {
        //   field: 'CustNo',
        //   title: '短信账号',
        // },
        {
          field: 'Branch',
          title: '发送机构',
          'min-width': '150px'
        },
        {
          field: 'Phone',
          title: '手机号码',
          'min-width': '180px'
        }, {
          field: 'TrxDate',
          title: '提交日期',
          'min-width': '210px'
        }, {
          field: 'OriStat',
          title: '原短信状态报告',
          'min-width': '210px'
        }, {
          field: 'OriChnl',
          title: '原通道',
          'min-width': '180px'
        }, {
          field: 'NewChnl',
          title: '目的通道',
          'min-width': '180px'
        }, {
          field: 'MsgId',
          title: '短信标识',
          'min-width': '180px'
        }],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      showModel: {
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now()
            // return time.getTime() > Date.now() || time.getTime() < new Date().setDate(new Date().getDate() - 7)
          },
        },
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
    await this.getEntpNo();
    await this.getChnlLst();
    await this.getOrgList();
    /* 初始化时间 */
    var dateNow = new Date();
    var date = {
      year: dateNow.getFullYear(),
      month: dateNow.getMonth() + 1,
      day: dateNow.getDate(),
    };
    this.formModel.edtime = date.year + "-" + (date.month >= 10 ? date.month : "0" + date.month) + "-" + (date.day >= 10 ? date.day : "0" + date.day); // 结束时间
    dateNow.setDate(dateNow.getDate() - 7);
    date = {
      year: dateNow.getFullYear(),
      month: dateNow.getMonth() + 1,
      day: dateNow.getDate(),
    };
    this.formModel.bgtime = this.formModel.edtime
    // this.formModel.bgtime =
    //   date.year +
    //   "-" +
    //   (date.month >= 10 ? date.month : "0" + date.month) +
    //   "-" +
    //   (date.day >= 10 ? date.day : "0" + date.day); // 开始时间
    this.daterange.push(this.formModel.edtime);
    this.daterange.push(this.formModel.edtime);
    await this.GetAsmsQueueList();
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.GetAsmsQueueList();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.GetAsmsQueueList();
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
    //获取待发送列表
    async GetAsmsQueueList () {
      const oneMonthInMilliseconds = 31 * 24 * 60 * 60 * 1000; // 一个月的毫秒数，按照31天计算
      const startDate = new Date(this.daterange[0]);
      const endDate = new Date(this.daterange[1]);
      const timeDifference = endDate.getTime() - startDate.getTime();

      if (timeDifference > oneMonthInMilliseconds) {
        this.$message.error('查询时间不能超过一个月！');
        return;
      }
      this.loading = true;
      let params = {};
      params.BgDate = this.formModel.bgtime.replace(/-/g, '');
      params.EdDate = this.formModel.edtime.replace(/-/g, '');
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      if (this.formModel.Status) params.Status = this.formModel.Status;
      if (this.formModel.MsgId) params.MsgId = this.formModel.MsgId;
      if (this.formModel.Content) params.Content = this.formModel.Content;
      // if (this.formModel.Phone) params.Phone = this.formModel.Phone;
      if (this.formModel.Phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.Phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.Phone = this.formModel.Phone;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      if (this.formModel.Sign) params.Sign = this.formModel.Sign;
      if (this.formModel.InChnl) params.InChnl = this.formModel.InChnl;
      if (this.formModel.Branch) params.Branch = this.formModel.Branch;
      if (this.formModel.OriChnl) params.OriChnl = this.formModel.OriChnl;
      if (this.formModel.NewChnl) params.NewChnl = this.formModel.NewChnl;
      params.TrxCode = "qryRetryJnl";
      await tobesentgetlst(paramsToFormData(params)).then(res => {
        if (res.rspcode !== "00000") {
          // this.$message.error(res.rspcode + "-" + res.rspmsg);
          this.tableData = [];
          this.tablePage.totalResult = 0;
        } else {
          var newRows = [];
          if (this.formModel.status == "2") {
            newRows = res.Ds1;
          } else {
            for (var i = 0; i < res.Ds1.length; i++) {
              if (res.Ds1[i].status != "2") {
                newRows.push(res.Ds1[i]);
              }
            }
          }
          this.tableData = newRows;
          this.tablePage.totalResult = newRows.length;
        }
      });

      this.loading = false;
    },
    formartDateTimeWithWidth (data) {
      const formattedDateString = `${data.substr(0, 4)}-${data.substr(4, 2)}-${data.substr(6, 2)}`;
      return formattedDateString;
    },
    //日期变更事件
    datechange () {
      this.formModel.bgtime = "20" + this.daterange[0].format("ymd");
      this.formModel.edtime = "20" + this.daterange[1].format("ymd");
    },
    /* 短信标识搜索按钮 */
    handleIconClick () {
      var id = this.formModel.MsgId;
      if (!id) {
        this.$message.error("请输入短信标识");
      } else {
        this.asmswaitdtl.dialogFormVisible = true;
        this.asmswaitdtl.dialogId = id;
      }
    },
    // 更多条件操作
    toggleAdvanceSearch () {
      this.advanceSearchFlag = !this.advanceSearchFlag;
    },
    /* 获取通道列表 */
    async getChnlList () {
      this.chnlOptions = []
      const res = await getChnllist()
      if (res.rspcode === "00000") {
        let data = res.data;
        for (let i = 0; i < data.length; i++) {
          this.chnlOptions.push({
            value: data[i].chnlno,
            label: data[i].chnlno + "-" + data[i].chnlname
          })
        }
      }
    },
    // 获取通道列表
    async getChnlLst () {
      let list = [];
      await getChnlNoLst().then(res => {
        if (res.rspcode === "00000") {
          for (let i = 0; i < res.data.length; i++) {
            list.push({
              value: res.data[i].chnlno,
              label: res.data[i].chnlno + "-" + res.data[i].chnlname,
              servno: res.data[i].servno
            });
          }
          list.sort(compare);
          this.channelListOptions = list;
        }
      })
    },
    // 时间戳转换成时间 add by zhy 20230706
    timestampToTime (timestamp) {
      var date = new Date(timestamp * 1000);//时间戳为10位需*1000，时间戳为13位的话不需乘1000
      var Y = date.getFullYear() + '-';
      var M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-';
      var D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' ';
      var h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':';
      var m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':';
      var s = (date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds());
      return Y + M + D + h + m + s;
    },
    //获取详情 add by zhy 20230718
    getdetail () {
      if (this.selectData.length == 0) {
        this.$message.error('请选择一行')
      } else {
        this.asmswaitdtl.dialogFormVisible = true
      }
    },
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = [row];
    },
  },
};
</script>

<style scoped>
/deep/ .el-input.is-disabled .el-input__inner {
  color: #000000;
}
/deep/ .el-textarea.is-disabled .el-textarea__inner {
  background-color: #f5f7fa;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}
/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}
#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
.el-form-item {
  margin-bottom: 2px;
}
</style>
<style>
.sendentpno .vue-treeselect__control {
  height: 26px;
  line-height: 26px;
  margin-top: 4px;
}
.sendentpno .vue-treeselect__placeholder,
.vue-treeselect__single-value {
  line-height: 28px;
}
</style>
