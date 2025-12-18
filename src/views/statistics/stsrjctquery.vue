<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row>
          <el-col :span="8">
            <!-- <el-form-item label="短信账号："
                          prop="custno">
              <el-select v-model="searchform.custno"
                         filterable
                         clearable
                         placeholder="请选择"
                         size="mini"
                         style="width: 80%;">
                <el-option v-for="item in showModel.customerListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item> -->
            <el-form-item label="发送机构："
                          class="sendentpno"
                          prop="custno">
              <!-- <el-select v-model="searchform.Branch"
                         filterable
                         clearable
                         placeholder="请选择"
                         size="mini"
                         style="width: 80%;">
                <el-option v-for="item in branchlist"
                           :key="item.entpid"
                           :label="item.entpid +'-' + item.entpname"
                           :value="item.entpid">
                </el-option>
              </el-select> -->
              <treeselect :options="datalist"
                          :normalizer="normalizer"
                          style="font-size: 12px;width: 70%;"
                          placeholder="请选择发送机构"
                          noChildrenText="没有数据了"
                          noOptionsText="没有数据"
                          noResultsText="没有搜索结果"
                          v-model="searchform.Branch" />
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
      </el-form>
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     icon="fa fa-search"
                     size="mini"
                     @click="getDataFirstPage"> 搜索</el-button>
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
          <vxe-table-column v-for="(column, index) in tableColumnList"
                            :key="index"
                            v-bind="column">
            <template v-slot="{row}"
                      v-if="column.field == 'InsDate'">
              {{row.InsDate.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3")}}
            </template>
            <!-- <template v-slot="{row}"
                      v-else-if="column.field == 'CustNo'">
              {{custNoFormat(row.CustNo)}}
            </template> -->
            <template v-slot="{row}"
                      v-else-if="column.field == 'Branch'">
              {{BranchFormat(row.Branch)}}
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'ErrMsg'">
              {{ErrMsgFormat(row)}}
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
  </div>

</template>

<script>
import { getCustNo, getErdsList, getErrCode } from "@/api/stsrjctquery";
import { paging } from "@/utils";
import { getCustNoList } from "@/utils/commonRequests";
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "stsrjctquery",
  components: { Treeselect },
  computed: {
    custNoFormat () {
      const map = new Map();
      this.showModel.customerListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    BranchFormat () {
      const map = new Map();
      this.branchlist.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpname = map.get(data);
        if (entpname) {
          return `${data}-${entpname}`;
        } else {
          return data;
        }
      }
    },
    ErrMsgFormat () {
      const map = new Map();
      this.showModel.errorCodeList.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data.ErrCode) || data.ErrCode;
      }
    }
  },
  data () {
    return {
      searchform: {
        custno: '',
        Branch: null
      },
      showModel: {
        customerListOptions: [],
        errorCodeList: [],
        daterange: [+new Date(), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
      },
      tableData: [],
      tableColumnList: [
        { field: "InsDate", title: "日期" },
        { field: "Branch", title: "发送机构" },
        { field: "ErrCode", title: "平台错误码" },
        { field: "ErrMsg", title: "错误信息" },
        { field: "Cnt", title: "失败数" },
        { field: "PhCnt", title: "失败号码数" },
      ],
      loading: false,
      //总条目数
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      branchlist: [],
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
    this.getCustLst()
    this.getErrCodeLst()
    this.getData()
    this.getEntpNo()
    this.getEntpNolist()
  },
  methods: {
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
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
      params.TrxCode = 'getRjctCnt'
      params.PageNo = this.tablePage.currentPage
      params.PageSize = this.tablePage.pageSize
      params.BgDate = new Date(this.showModel.daterange[0]).format('Ymd')
      params.EdDate = new Date(this.showModel.daterange[1]).format('Ymd')
      params.fGrp = '1'
      // if (this.searchform.custno) params.CustNo = this.searchform.custno
      if (this.searchform.Branch) params.Branch = this.searchform.Branch

      const res = await getErdsList(params)
      if (!res.TtlCnt) {
        this.totalResult = 0
        this.tableData = []
      } else {
        let data = res.Ds1
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          data
        ).data; // 前端分页
        this.totalResult = Number(res.TtlCnt)
      }
      this.loading = false
    },
    async getCustLst () {
      this.showModel.customerListOptions = await getCustNoList();
      // this.showModel.customerListOptions = []
      // const cust = await getCustNo()
      // for (let i = 0; i < cust.data.length; i++) {
      //   this.showModel.customerListOptions.push({
      //     value: cust.data[i].custno,
      //     label: cust.data[i].custno + '-' + cust.data[i].custname
      //   });
      // }
    },
    async getEntpNolist () {
      // await getEntpList().then(res => {
      //   this.branchlist = res.data
      // })
      await getEntpList().then(res => {
        this.branchlist = res.data;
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
    async getErrCodeLst () {
      this.showModel.errorCodeList = []
      let data = new FormData()
      data.append('intfin', 'ZilSms')
      const errcode = await getErrCode()
      for (let i = 0; i < errcode.data.length; i++) {
        this.showModel.errorCodeList.push({
          value: errcode.data[i].errorcode,
          label: errcode.data[i].errormsg
        })
      }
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
