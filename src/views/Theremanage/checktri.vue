<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="归属机构："
                          class="sendentpno">
              <!-- <el-select v-model="formModel.orgNo"
                         style="width:80%"
                         class="custom-select"
                         disabled
                         size="mini"
                         placeholder="">
                <template #prefix>
                  <i class="el-input__icon el-icon-search"
                     style="cursor: pointer;float: right;"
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
                          v-model="formModel.orgNo" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="创建时间:">
              <el-date-picker :clearable="false"
                              :editable="false"
                              style="width:80%"
                              placeholder="选择日期范围"
                              type="daterange"
                              size="mini"
                              v-model="daterange">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="渠道名称:">
              <el-select clearable
                         filterable
                         placeholder="请选择"
                         style="width:80%"
                         size="mini"
                         v-model="formModel.chnlNo">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in showModel.ChanListOption">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20"
                v-show="advanceSearchFlag">
          <el-col :span="8">
            <el-form-item label="批次号:">
              <el-input placeholder="查询批次号不少于6位"
                        style="width:80%"
                        size="mini"
                        v-model="formModel.batno"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态:">
              <el-select clearable
                         placeholder="请选择"
                         size="mini"
                         style="width:80%"
                         v-model="formModel.status">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in statusOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="类型:">
              <el-select clearable
                         placeholder="请选择"
                         size="mini"
                         style="width:80%"
                         v-model="formModel.fctgy">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in fctgyOptions">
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
          <el-button type="primary"
                     icon="fa fa-search"
                     size="mini"
                     @click="getDataFirstPage"> 搜索</el-button>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-plus"
                     @click="increase">新增</el-button>
          <el-button size="mini"
                     :icon="advarceIconClass"
                     @click="toggleAdvanceSearch"> 展开</el-button>
        </template>
      </vxe-toolbar>
      <!-- 表格本体 -->
      <vxe-table size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="xTable"
                 row-id=""
                 :export-config="{}"
                 :sort-config="{
          trigger: 'cell',
          defaultSort: { field: 'lasttime', order: 'desc' },
        }"
                 empty-text="暂无数据"
                 :data="tableData"
                 @cell-dblclick="upDate"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{row}"
                    v-if="column.field == 'chnlno'">
            <span v-if="row.chnlno == '*'">*-所有渠道</span>
            <span v-else>{{changeinchl(row.chnlno)}}</span>
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field == 'status'">
            <span v-if="row.status == 1"
                  style="color:#1c84c6;">未处理</span>
            <span v-else-if="row.status == 2"
                  style="color:#DEA726;">处理中</span>
            <span v-else-if="row.status == 3"
                  style="color:#1ab394;">处理成功</span>
            <span v-else-if="row.status == 4"
                  style="color: #ed5666;">处理失败</span>
            <span v-else></span>
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field == 'fctgy'">
            <span v-if="row.fctgy == 1"
                  style="color:#1ab394;">三要素验证</span>
            <span v-else-if="row.fctgy == 2"
                  style="color:#DEA726;">二次卡验证</span>
            <span v-else-if="row.fctgy == 3"
                  style="color:#1c84c6;">号码状态验证</span>
            <span v-else></span>
          </template>
          <template v-slot="{row}"
                    v-else-if="column.field == 'cnt'">
            <span style="color:#ed5666">{{row.succcnt}}</span>/<span>{{row.ttlcnt}}</span>
          </template>
          <!-- <template v-slot="{row}"
                    v-else-if="column.field == 'orgno'">
            <span style="cursor: pointer;color:#337ab7">{{ row.orgno }}</span>
          </template> -->
          <template v-slot="{ row }"
                    v-else-if="column.field == 'orgno'">
            <span style="color:#409EFF;cursor: pointer;text-align:center;"
                  :title="orgnochange(row.orgno)">{{ row.orgno }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager align="left"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager align="right"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </el-row>
    <!-- <phone-dialog ref="phoneDialg"
                  :id="dialogId"
                  :visible.sync="dialogVisible"
                  @get-data="getDataFirstPage">
    </phone-dialog> -->
    <institution-dialog ref="institutionDialog"
                        :visible.sync="entpFormVisible"
                        @selected-items="updateSelectedItems" />
    <checktri-dialog ref="checktriDialog"
                     :id="uid"
                     :visible.sync="checkVisible" />
  </div>
</template>

<script>
import {
  getlst,
} from "@/api/checkapi";
import PhoneDialog from "@/views/basic/components/phoneDialog";
import { getinchList } from "@/api/commonApi";
import institutionDialog from './components/institutionDialog.vue';
import { getEntpNoLst } from "@/utils/commonRequests";
import checktriDialog from './components/checktriDialog.vue';
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "checktri",
  components: { PhoneDialog, institutionDialog, checktriDialog, Treeselect },
  computed: {
    changeinchl (data) {
      const map = new Map();
      this.showModel.ChanListOption.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //归属机构格式转换 add by zhy 20230905
    orgnochange (data) {
      const map = new Map();
      this.branchList.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        if (entpno) {
          return `${data}-${entpno}`;
        } else {
          return `${data}`;
        }
      }
    }
  },

  data () {
    return {
      formModel: {
        custno: '',
        prdtid: '',
        batno: '',
        bgtime: '',
        edtime: '',
        status: '',
        fctgy: '',
        orgNo: null,
        chnlNo: '',
      },
      showModel: {
        agentid: '',
        entpNm: '',
        ChanListOption: [],
        productListOptions: [],
      },
      orgListOptions: [{
        value: "*",
        label: "*-所有机构"
      }],
      daterange: [],
      customerListOptions: [],
      prdtListOptions: [],
      statusOptions: [
        { value: '1', label: '未处理' },
        { value: '2', label: '处理中' },
        { value: '3', label: '处理成功' },
        { value: '4', label: '处理失败' }
      ],
      fctgyOptions: [
        { value: '1', label: '三要素验证' },
        { value: '2', label: '二次卡验证' },
        { value: '3', label: '号码状态验证' },
      ],
      entpModel: {
        defaultProps: {
          children: 'children',
          label: 'label'
        },
        treeData: [],
        curNode: '',
        pentpid: '',
        entpFormVisible: false,
        entpNm: '',
      },
      searchModel: {    // add by gdc 20190919
        customerOptions: [],
        matchRes: [],                    //搜索出的结果集
        offset: 15,                       //起始值
        limit: 15,                       //每页个数
      },
      tableColumnList: [
        {
          type: 'checkbox',
          width: '40px'
        }, {
          field: 'orgno',
          title: '机构',
          align: "center",
        }, {
          field: 'batno',
          title: '批次号',
          sortable: false,
        }, {
          field: 'chnlno',
          title: '渠道名称',
        }, {
          field: 'status',
          title: '状态',
          sortable: false,

        }, {
          field: 'fctgy',
          title: '类型',
          sortable: false,
        }, {
          field: 'cnt',
          title: "总条数",

        }, {
          field: 'lasttime',
          title: '最后更新时间',
          sortable: false,
        }
      ],
      tableData: [],
      loading: false,
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 20, // 一页显示几条
        totalResult: 0,
      },
      branchList: [],           // 归属机构
      advanceSearchFlag: false,         //展开条件显示隐藏
      advarceIconClass: 'fa fa-chevron-circle-down',              //展开条件按钮图标
      selectTableData: [],
      entpFormVisible: false,
      checkVisible: false,
      uid: '',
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
  mounted () {
    var dateNow = new Date();
    var startDate = new Date(dateNow.getTime() - 7 * 24 * 60 * 60 * 1000); // 获取七天前的日期
    this.daterange.push(startDate);
    this.daterange.push(dateNow);
    this.getEntpNo()
    this.getLabel()
    this.getinchList()
    this.getData()
  },
  methods: {
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
    },
    getData () {
      this.loading = true
      let params = {}
      params.pageno = this.tablePage.currentPage
      params.pagesize = this.tablePage.pageSize
      /*时间*/
      params.bgdate = this.formatterTime(this.daterange[0])
      params.eddate = this.formatterTime(this.daterange[1])
      if (this.formModel.custno) params.custno = this.formModel.custno
      if (this.formModel.prdtid) params.prdtid = this.formModel.prdtid
      if (this.formModel.batno) params.batno = this.formModel.batno
      if (this.formModel.status) params.status = this.formModel.status
      if (this.formModel.fctgy) params.fctgy = this.formModel.fctgy
      if (this.formModel.orgNo) {
        const parts = this.formModel.orgNo.split("-");
        params.orgNo = parts[0];
      }
      if (this.formModel.chnlNo) params.chnlNo = this.formModel.chnlNo
      getlst(params).then(res => {
        if (res.rspcode == '00000') {
          this.tableData = res.data
          this.tablePage.totalResult = parseInt(res.totalnum);
        }
        //  else {
        //   this.$message.error(res.rspmsg)
        // }
        this.loading = false
      })
      this.loading = false
    },
    formatterTime (date) {
      var year = date.getFullYear();
      var month = ("0" + (date.getMonth() + 1)).slice(-2);
      var day = ("0" + date.getDate()).slice(-2);
      var formattedDate = year + "-" + month + "-" + day;
      return formattedDate;
    },
    upDate ({ row }) {
      this.checkVisible = true
      this.uid = row.batno;
    },
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectTableData = this.$refs.xTable.getCheckboxRecords();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 点击归属机构 add by zhy 20230703
    handleinstitutionClick () {
      this.entpFormVisible = true;
    },
    //展开
    toggleAdvanceSearch () {
      this.advanceSearchFlag = !this.advanceSearchFlag
      if (!this.advanceSearchFlag) {
        this.advarceIconClass = 'fa fa-chevron-circle-down'
      } else {
        this.advarceIconClass = 'fa fa-chevron-circle-up'
      }
    },
    //新增
    increase () {
      this.$router.push('/checktri_add');
    },
    //获取渠道列表 add by zhy 20230718
    getinchList () {
      getinchList().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.inchnl
          item.label = item.inchnl + '-' + item.inchnlnm
        })
        this.showModel.ChanListOption = res.data
      })
    },
    // 更新父组件的选中项
    updateSelectedItems (items) {
      this.formModel.orgNo = items;
    },
    //获取机构列表
    async getLabel (row) {
      // const res = await getEntpNoLst();
      // this.branchList = res
      await getEntpList().then(res => {
        this.branchList = res.data;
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
.custom-select .el-input__suffix {
  display: none;
}
.custom-select .el-input__prefix {
  right: 5%;
}
.custom-select .el-input.is-disabled .el-input__inner {
  color: black;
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
