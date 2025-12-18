<template>
  <div>
    <el-dialog title="批量短信明细"
               :visible="visible"
               @close="close"
               top="5vh"
               :close-on-click-modal="false"
               width="70%">
      <el-form label-width="80px">
        <el-row :gutter="20">
          <!-- <el-col :span="8">
            <el-form-item label="短信账号">
              <el-select v-model="formModel.custno"
                         filterable
                         clearable
                         placeholder="请选择">
                <el-option v-for="item in custListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="8">
            <el-form-item label="发送机构">
              <!-- <el-select v-model="formModel.branch"
                         filterable
                         clearable
                         size="small"
                         style="width: 100%;"
                         placeholder="请选择">
                <el-option v-for="item in custListOptions"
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
                          style="font-size: 12px;"
                          noOptionsText="没有数据"
                          noResultsText="没有搜索结果"
                          v-model="formModel.branch" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="手机号码">
              <el-input v-model="formModel.phone"
                        size="small"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="返回码">
              <el-input v-model="formModel.retcode"
                        size="small"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <br />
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
                       ref="qrybatsmstable"
                       :column-config="{ resizable: true }"
                       :export-config="{}"
                       :tooltip-config="{ theme: 'light' }"
                       :row-id="rowId"
                       empty-text="暂无数据"
                       :data="tableData"
                       v-loading="loading"
                       @cell-dblclick="cellDBLClickEvent"
                       @checkbox-change="selectChangeEvent"
                       @checkbox-all="selectChangeEvent">
              <vxe-table-column v-for="(column, index) in tableColumnList"
                                :key="index"
                                v-bind="column">
                <template v-slot="{ row }"
                          v-if="column.field == 'state'">
                  <span style="color: black;"
                        v-if="row.state == 0">未提交</span>
                  <span style="color: green;"
                        v-else-if="row.state == 1">提交成功</span>
                  <span style="color:red;"
                        v-else-if="row.state == 2">提交失败</span>
                </template>
                <template v-slot="{ row }"
                          v-else-if="column.field == 'branch'">
                  <span>{{ branchformatter(row.branch) }}</span>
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
                <el-button @click="close">
                    关闭
                  </el-button>
              </template>
    </el-dialog>
    <batsmsinfo-dialog ref="batsmsinfoDialog"
                       :id="batsmsinfo.id"
                       :visible.sync="batsmsinfo.dialogVisible">
    </batsmsinfo-dialog>
  </div>
</template>

<script>
import { getBatList } from "@/api/smssending.js";
import { deepClone, paging } from "@/utils/index.js";
import batsmsinfoDialog from "./batsmsinfoDialog.vue";
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'

export default {
  name: "qrybatsms-dialog",
  components: { batsmsinfoDialog, Treeselect },
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    batno: {
      type: String,
      default () {
        return "0";
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        await this.getBatList(this.batno);
      }
    },
  },
  computed: {
    branchformatter () {
      const map = new Map();
      this.custListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "",
        phone: "",
        retcode: "",
        branch: null, // 发送机构 add by zhy 20230712
      },
      custListOptions: [],
      searchVal: "",
      rowId: "uid",
      tableData: [],
      allTableData: [],
      loading: false,
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      selectData: [],
      tableColumnList: [
        { field: "", type: "checkbox", width: 40 },
        { field: "batno", title: "批次号" },
        {
          field: "branch",
          title: "发送机构",
          width: 250,
        },
        { field: "content", title: "短信内容" },
        { field: "phone", title: "目的号码" },
        { field: "phcnt", title: "号码数" },
        { field: "retcode", title: "返回码" },
        { field: "state", title: "状态" },
        { field: "lasttime", title: "最后更新时间", width: 150, },
      ],
      batsmsinfo: {
        id: "",
        dialogVisible: false,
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
      falseShow: false
    };
  },
  async mounted () {
    // await this.getCustomerList();
    await this.getEntpNo();
    await this.getCommonEntpNoLst();
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getBatList();
    },
    // 获取机构列表 add by zhy 20230712
    async getCommonEntpNoLst () {
      await getEntpList().then(res => {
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
        for (let i = 0; i < res.data.length; i++) {
          this.custListOptions.push({
            value: res.data[i].entpid,
            label: `${res.data[i].entpid} - ${res.data[i].entpname}`,
          });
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
    /* 获取表格数据 */
    async getBatList () {
      this.loading = true;
      let params = {};
      params.batno = this.batno;
      for (let p in this.formModel) {
        if (this.formModel[p]) {
          params[p] = this.formModel[p];
        }
      }
      const res = await getBatList(params);
      if (res.rspcode == "00000") {
        this.allTableData = deepClone(res.data);
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
        this.totalResult = parseInt(res.totalnum);
      }
      this.loading = false;
    },
    /* 双击弹窗 */
    cellDBLClickEvent ({ row }) {
      this.batsmsinfo.id = row.id;
      this.batsmsinfo.dialogVisible = true;
    },
    /* checkbox 选单事件 */
    selectChangeEvent () {
      this.selectData = this.$refs.qrybatsmstable.getCheckboxRecords();
    },
    /* 切换页数事件 */
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getBatList();
    },
  },
};
</script>

<style scoped>
.el-form-item {
  margin-bottom: 2px;
}
</style>