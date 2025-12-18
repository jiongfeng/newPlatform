<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="归属机构："
                          class="sendentpno">
              <!-- <el-select v-model="searchform.orgNo"
                         style="width: 80%"
                         class="custom-select"
                         disabled
                         size="mini"
                         placeholder="">
                <template #prefix>
                  <i class="el-input__icon el-icon-search"
                     style="cursor: pointer; float: right"
                     @click="handleinstitutionClick"></i>
                </template>
              </el-select> -->
              <treeselect :options="datalist"
                          :normalizer="normalizer"
                          style="font-size: 12px;width: 70%;"
                          placeholder="请选择发送机构"
                          noChildrenText="没有数据了"
                          noOptionsText="没有数据"
                          noResultsText="没有搜索结果"
                          v-model="searchform.orgNo" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="提交时间："
                          prop="daterange">
              <el-date-picker v-model="showModel.daterange"
                              type="daterange"
                              size="mini"
                              :clearable="false"
                              :editable="false"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              value-format="yyyy-MM-dd"
                              :picker-options="showModel.pickerOptions"
                              style="width: 80%"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运营商：">
              <el-select clearable
                         placeholder="请选择"
                         v-model="showModel.teltp"
                         size="mini"
                         style="width: 80%">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.teltpList">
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
                       @click="getDataFirstPage">
              搜索</el-button>
          </el-button-group>
          <el-button-group style="margin-left: 10px;margin-right:10px;">
            <el-button :type="searchform.sumType == 'day' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-cubes"
                       @click="getDayLst">
              日统计</el-button>
            <el-button :type="searchform.sumType == 'month' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-database"
                       @click="getMonLst">
              月统计
            </el-button>
            <el-button :type="searchform.sumType == 'quarter' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-sitemap"
                       @click="getSeasonLst">
              季度统计
            </el-button>
            <el-button :type="searchform.sumType == 'year' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-yelp"
                       @click="yearsearch">
              年统计
            </el-button>
          </el-button-group>
          <el-button-group>
            <el-button type="primary"
                       size="mini"
                       icon="fa fa-file-excel-o"
                       @click="excelExport">
              条件导出</el-button>
          </el-button-group>
        </template>
      </vxe-toolbar>
      <div>
        <div>
          <vxe-table highlight-hover-row
                     size="mini"
                     border
                     row-key
                     show-overflow
                     stripe
                     round
                     :data="tableData"
                     auto-resize
                     ref="xTable1"
                     row-id="id"
                     :column-config="{ resizable: true }"
                     :export-config="{}"
                     :tooltip-config="{ theme: 'light' }"
                     empty-text="暂无数据"
                     v-loading="loading">
            <vxe-table-column v-for="(column, index) in tableColumnList"
                              :key="index"
                              v-bind="column">
              <template v-slot="{ row }"
                        v-if="column.field == 'teltp'">
                <span>{{ teltpFormatter(row.teltp) }}</span>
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
      </div>
    </el-row>
    <lnch-rds-ag-dialog ref="lnchRdsAgDialog"
                        :options="lnchRdsAgDialogOptions"
                        :visible.sync="lnchRdsAgDialogVisible"></lnch-rds-ag-dialog>
    <institution-dialog ref="institutionDialog"
                        :visible.sync="entpFormVisible"
                        @selected-items="updateSelectedItem" />
  </div>
</template>

  <script>
import { getSignSts } from "@/api/signedquery";
import { paramsToFormData } from "@/utils/tools";
import { getEntpNoLst } from "@/utils/commonRequests";
import lnchRdsAgDialog from "@/views/statistics/components/lnchRdsAgDialog";
import store from "@/store";
import institutionDialog from "@/views/Theremanage/components/institutionDialog.vue";
import { signstsdaily_excel } from "@/utils/url";
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "signestitution",
  components: { lnchRdsAgDialog, institutionDialog, Treeselect },
  data () {
    let that = this
    return {
      tableData: [],
      tableColumnList: [
        {
          field: "trxdate",
          title: "日期",
          align: "center",
          formatter: (value, row, index) => {
            return that.trxDateFormat(value.cellValue)
          },
        },
        {
          field: "entpno",
          title: "机构号",
          align: "center",
          formatter: (row, value, index) => {
            return that.orgnoformatter(row.cellValue)
          }
        },
        {
          field: "teltp",
          title: "运营商",
          align: "center",
        },
        {
          field: "signcnt",
          title: "签约数",
          align: "center",
        },
        {
          field: "canclecnt",
          title: "解约数",
          align: "center",
        },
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
        stsType: 1,
        reqType: 2,
        sumType: "day",
        orgNo: null,
      },
      showModel: {
        entpList: [],
        daterange: [new Date(), new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        entpNoOptions: [],
        teltp: "",
        teltpList: [
          { value: "1", label: "移动" },
          { value: "2", label: "联通" },
          { value: "3", label: "电信" },
        ],
      },
      lnchRdsAgDialogVisible: false,
      lnchRdsAgDialogOptions: {},
      entpFormVisible: false,
      totaldata: [],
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
  computed: {
    //运营商格式转换 add by zhy 20231116
    teltpFormatter (data) {
      const map = new Map();
      this.showModel.teltpList.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //归属机构格式转换
    orgnoformatter (data) {
      const map = new Map();
      this.showModel.entpNoOptions.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    },
  },
  mounted () {
    const currentDate = new Date();
    currentDate.setDate(1);
    const dateObj = new Date(currentDate);
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth() + 1;
    const day = dateObj.getDate();
    const formattedDate = `${year}-${month.toString().padStart(2, "0")}-${day
      .toString()
      .padStart(2, "0")}`;
    const data = new Date();
    const year1 = data.getFullYear();
    const month1 = data.getMonth() + 1;
    const day1 = data.getDate();
    const formattedDate1 = `${year1}-${month1
      .toString()
      .padStart(2, "0")}-${day1.toString().padStart(2, "0")}`;
    this.showModel.daterange[0] = formattedDate;
    this.showModel.daterange[1] = formattedDate1;
    const newDaterange = [...this.showModel.daterange]; // 创建一个新的数组并复制值
    this.showModel.daterange = newDaterange; // 将新数组赋给 this.showModel.daterange
    this.getData();
    this.getEntpNo();
    this.getOrgList();
  },
  methods: {
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    //日统计
    getDayLst () {
      this.tablePage.currentPage = 1;
      this.searchform.sumType = "day";
      this.getData();
    },
    //  月统计
    getMonLst () {
      this.tablePage.currentPage = 1;
      this.searchform.sumType = "month";
      this.getData();
    },
    // 季度统计
    getSeasonLst () {
      this.tablePage.currentPage = 1;
      this.searchform.sumType = "quarter";
      this.getData();
    },
    //年统计
    yearsearch () {
      this.tablePage.currentPage = 1;
      this.searchform.sumType = "year";
      this.getData();
    },
    /* 条件导出 */
    excelExport () {
      let bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      let eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      let entpNo = this.searchform.orgNo.split("-")[0];
      let sumType = this.searchform.sumType;
      let telTp = this.showModel.teltp;
      if (this.totaldata) {
        window.location.href =
          signstsdaily_excel +
          "?bgDate=" +
          bgdate +
          "&edDate=" +
          eddate +
          "&isAll=" +
          1 +
          "&sumType=" +
          sumType +
          "&entpNo=" +
          entpNo +
          "&telTp=" +
          telTp +
          "&token=" +
          encodeURIComponent(store.getters.token);
      } else {
        this.$message.error("报表无数据");
      }
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    //获取统计数据
    async getData () {
      // this.loading = true;
      let params = {};
      params.pageNo = this.tablePage.currentPage;
      params.pageSize = this.tablePage.pageSize;
      params.bgDate = this.showModel.daterange[0].replace(/-/g, "");
      params.edDate = this.showModel.daterange[1].replace(/-/g, "");
      if (this.showModel.teltp) params.telTp = this.showModel.teltp;
      if (this.searchform.orgNo)
        params.entpNo = this.searchform.orgNo.split("-")[0];
      if (this.searchform.sumType) params.sumType = this.searchform.sumType;
      params.isAll = 1;
      const res = await getSignSts(params);
      if (res.rspcode == "00000") {
        this.totalResult = Number(res.totalnum);
        this.tableData = res.data;
        this.totaldata = res.data[res.data.length - 1];
      }
      // else {
      //   this.$message.error(res.rspmsg);
      // }
      // this.loading = false;
    },
    // 点击归属机构 add by zhy 20230703
    handleinstitutionClick () {
      this.entpFormVisible = true;
    },
    // 更新父组件的选中项
    updateSelectedItem (items) {
      this.searchform.orgNo = items;
    },
    // 获取机构列表
    async getOrgList () {
      // this.showModel.entpNoOptions = await getEntpNoLst();
      await getEntpList().then(res => {
        this.showModel.entpNoOptions = res.data;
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
    //日期格式转换 add by zhy 20231011
    trxDateFormat (data) {
      if (this.searchform.sumType == "day") {
        return data.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
      } else {
        return data.replace(/^(\d{4})(\d{2})$/, "$1-$2");
      }
      return data
    },
  },
};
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
