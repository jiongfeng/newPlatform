<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8" v-if="isSendentpno == '0'">
            <el-form-item label="归属机构："
                          class="sendentpno">
              <treeselect :options="datalist"
                          :normalizer="normalizer"
                          style="font-size: 12px;width: 80%;"
                          placeholder="请选择发送机构"
                          noChildrenText="没有数据了"
                          noOptionsText="没有数据"
                          noResultsText="没有搜索结果"
                          v-model="searchform.entpno" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="提交方式：">
              <el-select clearable
                         filterable
                         size="mini"
                         style="width:80%"
                         placeholder="请选择"
                         v-model="searchform.inftp">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in inftypeListOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="日期："
                          prop="daterange">
              <el-date-picker v-model="showModel.daterange"
                              type="daterange"
                              size="mini"
                              :clearable="false"
                              :editable="false"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              :picker-options="showModel.pickerOptions"
                              style="width: 80%;"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="通道：">
              <el-select clearable
                         filterable
                         size="mini"
                         style="width: 80%;"
                         placeholder="请选择"
                         v-model="searchform.chnlno">
                <el-option :key="item.value"
                           :label="item.value +'-'+item.servno"
                           :value="item.value"
                           v-for="item in channelListOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
          <el-form-item label="运营商：">
            <el-select v-model="searchform.teletp"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 80%">
              <el-option v-for="item in operatortypeOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        </el-row>
      </el-form>
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button-group>
            <el-button type="primary"
                       icon="fa fa-search"
                       size="mini"
                       @click="getDataFirstPage"> 搜索</el-button>
          </el-button-group>
          <el-button-group style="margin-left: 10px;margin-right: 10px;">
            <el-button :type="SumTp == 'D' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-cubes"
                       @click="getDayLst"> 日统计</el-button>
            <el-button :type="SumTp == 'M' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-database"
                       @click="getMonLst"> 月统计
            </el-button>
            <el-button :type="SumTp == 'Q' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-sitemap"
                       @click="seasonsearch"> 季度统计
            </el-button>
            <el-button :type="SumTp == 'Y' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-yelp"
                       @click="yearsearch"> 年统计
            </el-button>
          </el-button-group>
          <el-button-group>
            <el-button type="primary"
                       size="mini"
                       icon="fa fa-file-excel-o"
                       @click="excelExport"> 条件导出</el-button>
          </el-button-group>
          <el-button-group>
            <el-button type="primary"
                       size="mini"
                       style="margin-left: 10px;"
                       icon="fa fa-edit"
                       @click="adjust"> 计费调整</el-button>
          </el-button-group>
          <el-button-group>
            <el-button type="primary"
                       size="mini"
                       style="margin-left: 10px;"
                       icon="fa fa-edit"
                       @click="adjustflow"> 计费调整流水</el-button>
          </el-button-group>
        </template>
      </vxe-toolbar>
      <div>
        <vxe-table highlight-hover-row
                   size="mini"
                   border
                   row-key
                   show-overflow
                   stripe
                   round
                   auto-resize
                   ref="xTable1"
                   row-id="id"
                   :column-config="{ resizable: true }"
                   :export-config="{}"
                   :tooltip-config="{ theme: 'light' }"
                   empty-text="暂无数据"
                   :data="tableData"
                   v-loading="loading">
          <!--  业务统计表格  -->
          <vxe-table-column v-for="(column, index) in tableColumnList1"
                            :key="index"
                            v-bind="column">
            <template v-slot="{row}"
                      v-if="column.field == 'deptid'">
              <span v-if="row.deptid"
                    v-html="deptidfommater(row.deptid)"></span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'chnlno'">
              <span :title="chnlnofommter(row.chnlno)"
                    style="color:#337ab7;cursor: pointer;">{{ serverchange(row.chnlno) }}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'inftp'">
              <span>{{ inftypeformatter(row.inftp) }}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'teletp'">
              <span>{{ operatortypematter(row.teletp) }}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'dvsbmtcnt'">
              <span>{{ dvsbmtcntfomatter(row) }}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'dvfeecnt'">
              <span>{{ dvfeecntfomtter(row) }}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'feecost'">
              <span>{{ feecostformatter(row.feecost) }}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'ttlcost'">
              <span>{{ tlcosrformatter(row) }}</span>
            </template>
          </vxe-table-column>
        </vxe-table>
      </div>
      <!-- 表格分页器 -->
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange"></vxe-pager>
    </el-row>
    <institution-dialog ref="institutionDialog"
                        :visible.sync="entpFormVisible"
                        @selected-items="updateSelectedItem" />
    <adjustment-dialog ref="adjustmentDialog"
                       :visible.sync="entpForm2Visible" />
    <adjustflow-dialog ref="adjustflowDialog"
                       :visible.sync="entpForm3Visible" />
  </div>

</template>

<script>
import { stsfeequery_excel } from "@/utils/url";
import store from "@/store";
import { paramsToFormData } from "@/utils/tools";
import { stsfeeGetlist } from "@/api/statistics";
import institutionDialog from '@/views/Theremanage/components/institutionDialog.vue';
import { getChnlNoLst } from "@/api/commonApi";
import { getEntpNoLst } from "@/utils/commonRequests";
import adjustmentDialog from './components/adjustmentDialog.vue';
import adjustflowDialog from './components/adjustflowDialog.vue';
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"
import { getuserstat } from "@/api/SMSaccoung/user"    // update by csm 20240122
import { getEntpInfo } from "@/api/account"  // update by csm 20240122

export default {
  name: "erdssumquery",
  components: { institutionDialog, adjustmentDialog, adjustflowDialog, Treeselect },
  computed: {
    trxDateFormat () {
      return (data) => {
        if (this.SumTp == "D") {
          return data.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
        } else {
          return data.replace(/^(\d{4})(\d{2})$/, "$1-$2");
        }
        return data
      }
    },
    serverchange (data) {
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
    //机构格式转换
    deptidfommater (row) {
      const map = new Map();
      this.customerListOptions.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    },
    //通道格式转换
    chnlnofommter (row) {
      const map = new Map();
      this.channelListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //提交方式转化
    inftypeformatter (row) {
      const map = new Map();
      this.inftypeListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //提交方式转化
    operatortypematter (row) {
      const map = new Map();
      this.operatortypeOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
  },
  data () {
    return {
      tableData: [],
      tableColumnList1: [
        { field: "trxdate", title: "日期" },
        { field: "deptid", title: "机构", width: 400 },
        { field: "chnlno", title: "通道" },
        { field: "teletp", title: "运营商" },
        { field: "inftp", title: "提交方式" },
        { field: "dvsbmtcnt", title: "提交总量" },
        { field: "dvfeecnt", title: "计费总量" },
        { field: "feecost", title: "单价" },
        { field: "ttlcost", title: "总金额" },
      ],
      loading: false,
      //总条目数
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      //当前页数
      searchform: {
        bgtime: '',
        edtime: '',
        deptid: '',
        chnlno: '',
        inftp: '',
        teletp:''
      },
      // 提交方式
      inftypeListOptions: [
        { value: "0", label: "接口发送" },
        { value: "1", label: "页面发送" },
        { value: "2", label: "总行分摊" },
      ],
      /* 运营商 add by syb 20250115 */
      operatortypeOptions: [
          { value: "1", label: "移动（广电）" },
          { value: "2", label: "联通" },
          { value: "3", label: "电信" },
          { value: "4", label: "全网" },
        ],
      showModel: {
        daterange: [new Date().setDate(new Date().getDate() - 10), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        item: '1',
      },
      SumTp: 'D',
      teletpOptions: [],
      entpFormVisible: false,
      entpForm2Visible: false,
      entpForm3Visible: false,
      channelListOptions: [],
      customerListOptions: [],
      totaldata: '',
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
      isSendentpno: ''                              // add by csm 20240123    如果机构是非总行 那么就不显示归属机构
    }
  },
  mounted () {
    this.getData()
    this.GetchnlnoLst()
    this.getEntpNo()
    this.getOrgList()
    this.userMessage()                         // add by csm 20240123
  },
  methods: {
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
    },
    // 获取用户的信息            add by csm 20240122
    async userMessage() {
      const res = await getuserstat()                     // add by csm 20240123 获取该用户的个人信息
      getEntpInfo(res.agentid).then((res) => {
          this.isSendentpno = res.entptype                  // add by csm 20240123 获取机构类型
        })
    },
    //日统计
    getDayLst () {
      this.tablePage.currentPage = 1
      this.SumTp = "D";
      this.getData()
    },
    //  月统计
    getMonLst () {
      this.tablePage.currentPage = 1
      this.SumTp = "M";
      this.getData()
    },
    //季度统计
    seasonsearch () {
      this.tablePage.currentPage = 1
      this.SumTp = 'Q'
      this.getData()
    },
    //年统计
    yearsearch () {
      this.tablePage.currentPage = 1
      this.SumTp = 'Y'
      this.getData()
    },
    /* 导出报表 */
    excelExport () {
      var bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      var eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var SumTp = ""; // 导出统计类型（月统计/日统计/年统计）
      var totaldatas = '';
      var deptid = "";
      var inftp = "";
      var chnlno = "";
      var teletp = "";
      var ExclChnl = "C0029";
      var ExclTeleTp = "0";
      if (this.SumTp) {
        SumTp = this.SumTp;
      } else {
        SumTp = "D";
      }
      if (this.searchform.deptid) {
        deptid = this.searchform.deptid;
      }
      if (this.searchform.inftp) {
        inftp = this.formModel.inftp;
      } else {
        inftp = "3"; // 查询包含总行分摊
      }
      if (this.searchform.chnlno) {
        chnlno = this.searchform.chnlno;
      }
      if (this.totaldata) { // 添加汇总数据
        var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
        tempTotaldata.dvsbmtcnt = parseFloat(tempTotaldata.dvsbmtcnt) / 100 + parseFloat(tempTotaldata.feesucccnt) + parseFloat(tempTotaldata.feefailcnt) + parseFloat(tempTotaldata.feenoncnt);
        tempTotaldata.dvfeecnt = parseFloat(tempTotaldata.dvfeecnt) / 100 + parseFloat(tempTotaldata.feesucccnt);
        tempTotaldata.ttlcost = parseFloat(tempTotaldata.ttlcost) / 100;
        totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
        window.location.href = stsfeequery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + '&DeptId=' + deptid + '&InfTp=' + inftp + '&TeleTp=' + teletp + '&ChnlNo=' + chnlno + '&ExclChnl=' + ExclChnl + '&ExclTeleTp=' + ExclTeleTp + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
      } else { // 无数据不让导出 edit by sys 20210825
        this.$message.error('报表无数据');
      }
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    async getData () {
      this.loading = true
      let params = {}
      params.PageNo = this.tablePage.currentPage
      params.PageSize = this.tablePage.pageSize
      params.BgDate = new Date(this.showModel.daterange[0]).format('Ymd')
      params.EdDate = new Date(this.showModel.daterange[1]).format('Ymd')
      if (this.searchform.chnlno) params.ChnlNo = this.searchform.chnlno
      if (this.searchform.teletp  && this.searchform.teletp != '4') {
        params.TeleTp = this.searchform.teletp
      }
      if (this.searchform.deptid) {
        var parts = this.searchform.deptid.split("-");
        params.DeptId = parts[0]
      }
      params.ExclChnl = 'C0029'
      params.ExclTeleTp = '0'
      params.OnlyBranch = '1'
      if (this.searchform.inftp) {
        params.InfTp = this.searchform.inftp
      } else {
        params.InfTp = '3'
      }
      if (this.SumTp) params.SumTp = this.SumTp
      const res = await stsfeeGetlist(paramsToFormData(params))
      if (res.rspcode == "00000") {
        this.totalResult = Number(res.TtlCnt)
        this.tableData = res.Ds1
        this.totaldata = res.Ds1[res.Ds1.length - 1]
      }
      // else {
      //   this.$message.error(res.rspmsg)
      // }
      this.loading = false
    },
    // 更新父组件的选中项
    updateSelectedItem (items) {
      this.searchform.deptid = items;
    },
    // 点击归属机构 add by zhy 20230703
    handleinstitutionClick () {
      this.entpFormVisible = true;
    },
    /* 获取通道列表 */
    async GetchnlnoLst () {
      this.channelListOptions = []
      const res = await getChnlNoLst()
      if (res.rspcode === '00000') {
        let data = res.data;
        for (let i = 0; i < data.length; i++) {
          if (data[i].state === "0") {
            this.channelListOptions.push({ value: data[i].chnlno, label: data[i].chnlno + '-' + data[i].chnlname, servno: data[i].servno })
          } else {
            this.channelListOptions.push({
              value: data[i].chnlno,
              label: data[i].chnlno + '-' + data[i].chnlname + '(已停用)',
              servno: data[i].servno
            })
          }
        }
      }
    },
    //获取机构列表 add by zhy 20230718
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
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
      })
    },
    //提交总量格式转换
    dvsbmtcntfomatter (row) {
      return (parseFloat(row.dvsbmtcnt) + parseFloat(row.feesucccnt) + parseFloat(row.feefailcnt) + parseFloat(row.feenoncnt)).toFixed(2);
    },
    //计费总量格式转化
    dvfeecntfomtter (row) {
      return (parseFloat(row.dvfeecnt) + parseFloat(row.feesucccnt)).toFixed(2);
    },
    //单价格式转换
    feecostformatter (data) {
      if (data == '*' || data == '') {
        return data;
      }
      return parseFloat(data).toFixed(5);
    },
    //总金额格式转换
    tlcosrformatter (row) {
      if (row.feecost) {              //金额手动计算 计费条数*单价 add by syb 20230424
        return parseFloat((parseFloat(row.dvfeecnt) + parseFloat(row.feesucccnt)) * row.feecost).toFixed(2);
      } else {
        return parseFloat(row.ttlcost).toFixed(2);
      }
    },
    adjust () {
      this.entpForm2Visible = true
    },
    adjustflow () {
      this.entpForm3Visible = true
    }
  }
}
</script>

<style scoped>
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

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
.stschnl-popover {
  background-color: white;
  color: #333333;
  font-size: 12px;
}
.popover-label {
  color: gray;
}
</style>
<style>
.custom-select .el-input__suffix {
  display: none;
}
.custom-select .el-input__prefix {
  right: 5%;
}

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
