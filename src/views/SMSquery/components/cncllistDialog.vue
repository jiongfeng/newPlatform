<!--退订流水查询 add by wcy 20221135-->
<template>
  <el-dialog title="退订流水查询"
             :visible="visible"
             @close="close"
             top="5vh"
             :close-on-click-modal="false"
             width="75%">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <!-- <el-col :span="8">
          <el-form-item label="短信账号">
            <el-select v-model="formModel.custno"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="8">
          <el-form-item label="发送机构"
                        class="sendentpno">
            <!-- <el-select v-model="formModel.DeptId"
                       filterable
                       clearable
                       size="small"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select> -->
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        style="font-size: 12px;"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.DeptId" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="手机号码">
            <el-input v-model="formModel.phone"
                      placeholder="请输入手机号码"
                      size="small"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="退订状态">
            <el-select v-model="formModel.stat"
                       filterable
                       clearable
                       size="small"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in statOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option></el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <div>
          <vxe-toolbar :custom="{ immediate: true }"
                       export
                       ref="xToolbar"
                       :refresh="{ query: getDataFirstPage }">
            <template v-slot:buttons>
              <el-button type="primary"
                         size="mini"
                         @click="getDataFirstPage">搜索</el-button>
            </template>
          </vxe-toolbar>
          <vxe-table highlight-hover-row
                     size="mini"
                     border
                     row-key
                     show-overflow
                     stripe
                     round
                     auto-resize
                     ref="XTable"
                     :column-config="{ resizable: true }"
                     :export-config="{}"
                     :tooltip-config="{ theme: 'light' }"
                     row-id="id"
                     empty-text="暂无数据"
                     :data="tableData"
                     v-loading="loading">
            <vxe-table-column v-for="(column, index) in tableColumnList"
                              :key="index"
                              v-bind="column">
              <template v-slot="{ row }"
                        v-if="column.field == 'RcvTime'">
                <span>{{ formartDateTimeWithWidth(row.RcvTime) }}</span>
              </template>
              <template v-slot="{ row }"
                        v-else-if="column.field == 'CnclTime'">
                <span>{{ formartDateTimeWithWidth(row.CnclTime) }}</span>
              </template>
              <template v-slot="{ row }"
                        v-else-if="column.field == 'BCode'">
                <span v-if="row.BCode == '*'"
                      style="color:#409EFF;">*-所有业务渠道</span>
                <span v-else
                      :title=" BcodeListmatter(row.BCode)"
                      style="cursor: pointer;color:#409EFF;">{{ row.BCode }}</span>
              </template>
              <template v-slot="{ row }"
                        v-else-if="column.field == 'PrdtId'">
                <span v-if="row.PrdtId == '*'"
                      style="color:#409EFF;">*-所有产品</span>
                <span v-else
                      :title="PrdtListmatter(row.PrdtId)"
                      style="cursor: pointer;color:#409EFF;">{{ row.PrdtId }}</span>
              </template>

              <template v-slot="{ row }"
                        v-else-if="column.field == 'DeptId'">
                <span style="color: #1c84c6; cursor: pointer; text-align: center"
                      :title="branchchange(row.DeptId)">{{ row.DeptId }}</span>
              </template>
              <!-- <template v-slot="{ row }"
                        v-else-if="column.field == 'TplNoLst'">
                <span style="color: #1c84c6; cursor: pointer; text-align: center">{{ TplNoLstchange(row.TplNoLst) }}</span>
              </template> -->
              <template v-slot="{ row }"
                        v-else-if="column.field == 'InChnl'">
                <span v-if="row.InChnl == '*'"
                      style="color:#409EFF;">*-所有渠道</span>
                <span v-else
                      :title="inchnListmatter(row.InChnl)"
                      style="cursor: pointer;color:#409EFF;">{{ row.InChnl }}</span>
              </template>
              <template v-slot="{ row }"
                        v-else-if="column.field == 'State'">
                <span v-if="row.State == '0'"
                      style="color:lightgrey;">
                  待处理
                </span>
                <span v-else-if="row.State == '1'"
                      style="color:#1ab394;">
                  退订成功
                </span>
                <span v-else-if="row.State == '2'"
                      style="color:#ed5666">
                  退订失败
                </span>
                <span v-else-if="row.State == '3'"
                      style="color:#ed5666">
                  响应失败
                </span>
                <span v-else>
                  {{row.State}}
                </span>
              </template>
            </vxe-table-column>
          </vxe-table>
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
    </el-form>
    <template #footer>
      <el-button @click="close">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { getCnclList } from "@/api/SMSquery";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getlst } from "@/api/Busscode"
import { getinchList } from "@/api/commonApi";
import { getproductinfo } from "@/api/product";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"
import { getEntpList } from "@/api/account";

export default {
  name: "cncllist-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  components: { Treeselect },
  computed: {
    //转换产品格式 add by zhy 20230731
    PrdtListmatter (data) {
      const map = new Map();
      this.productListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //转换业务渠道格式 add by zhy 20230731
    BcodeListmatter (data) {
      const map = new Map();
      this.inchnlLists.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //转换渠道格式 add by zhy 20230731
    inchnListmatter (data) {
      const map = new Map();
      this.minChnlListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    // 发送机构格式转换 add by zhy 20230829
    branchchange (data) {
      const map = new Map();
      this.customerListOptions.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        await this.getEntpNo();
        await this.getCnclList();
        await this.inchnlList();
        await this.getinchList();
        await this.getPrdtList();
        await this.getOrgList();
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "",
        phone: "",
        stat: "",
        DeptId: null, // 发送机构 add by zhy 20230713
      },
      customerListOptions: [],
      statOptions: [
        { value: "0", label: "待处理" },
        { value: "1", label: "退订成功" },
        { value: "2", label: "退订失败" },
      ],
      alltableData: [],
      tableData: [],
      loading: false,
      tableColumnList: [
        // { type: "checkbox", width: 40 },
        { field: "MsgId", title: "退订短信标识", width: 180 },
        { field: "DeptId", title: "发送机构" },
        { field: "Phone", title: "手机号码" },
        // { field: "entpno", title: "发送机构" },
        { field: "PrdtId", title: "退订产品" },
        { field: "InChnl", title: "渠道" },
        { field: "BCode", title: "业务渠道" },
        // { field: 'TplNoLst', title: "退订模板" },
        { field: "CnclTime", title: "退订时间", width: 150 },
        { field: "RcvTime", title: "取消时间", width: 150 },
        {
          field: "State",
          title: "退订状态",
        },
      ],
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      inchnlLists: [],
      minChnlListOptions: [],
      productListOptions: [],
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
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getCnclList();
    },
    //获取短信账号列表
    // async GetCustNoList () {
    //   this.customerListOptions = await getCustNoList();
    // },
    // 获取机构列表
    async getOrgList () {
      // this.showModel.entpNoOptions = await getEntpNoLst();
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
    formartDateTimeWithWidth (data) {
      if (data) {
        data = data.replace(
          /^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/,
          "$1-$2-$3 $4:$5:$6"
        );
        return data;
      }
      return data;
    },
    //获取退订流水
    async getCnclList () {
      this.loading = true;
      let params = {};
      params.TrxCode = "qryMoCnclJnl";
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      // if (this.formModel.custno) params.CustNo = this.formModel.custno;
      if (this.formModel.DeptId) params.DeptId = this.formModel.DeptId;
      // if (this.formModel.phone) params.Phone = this.formModel.phone;

      if (this.formModel.phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.Phone = this.formModel.phone;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      if (this.formModel.stat) params.State = this.formModel.stat;
      const res = await getCnclList(params);
      if (res.rspcode === "00000") {
        if (res.HostCode !== "000000") {
          this.$message.error(res.HostCode + "-" + res.HostMsg);
          (this.tableData = []), (this.totalResult = 0);
        }
        this.tableData = res.Ds1;
        this.totalResult = Number(res.TtlCnt);
      } else if (res.rspcode === "010001") {
        (this.tableData = []), (this.totalResult = 0);
      }
      this.loading = false;
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getCnclList();
    },
    //新增业务渠道 add by zhy 20230731
    inchnlList () {
      getlst().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.bcode
          item.label = `${item.bcode} - ${item.bcodenm}`
        })
        this.inchnlLists = res.data
      })
    },
    /* 获取产品 */
    getPrdtList () {
      this.productListOptions = [];
      getproductinfo().then(res => {
        var data = res.data;
        for (var i = 0; i < data.length; i++) {
          if (data[i].state === "0") {
            var option = { value: data[i].prdtid, label: data[i].prdtid + '-' + data[i].prdtname };
            this.productListOptions.push(option);
          }
        }
        var list = {};
        list.value = '*';
        list.label = '*-所有产品';
        this.productListOptions.unshift(list);
      })
    },

    //获取渠道列表 add by zhy 20230718
    getinchList () {
      getinchList().then(res => {
        let status = ''
        this.minChnlListOptions = [{ value: "*", label: "*-所有渠道" }]
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = '(已停用)'
          } else {
            status = ''
          }
          item.value = item.inchnl
          item.label = `${item.inchnl}${status} - ${item.inchnlnm}`
          this.minChnlListOptions.push(item)
        })
      })
    },
    //退订模板格式转换 add by zhy 20230904
    TplNoLstchange (data) {
      // 使用 trim() 方法去掉头部和尾部空格
      const trimmedStr = data.trim();
      // 使用正则表达式替换掉头部和尾部的逗号
      const result = trimmedStr.replace(/^,|,$/g, '');
      return result
    }
  },
};
</script>

<style scoped>
/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 10px !important;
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
