<template>
  <div>
    <el-dialog :visible="visible"
               @close="close"
               append-to-body
               :lock-scroll="false"
               :close-on-click-modal="false"
               width="65%"
               top="15vh">
      <div slot="title">
        <span>手机号码名单</span>
        <span style="color: #409eff; font-size: 12px">(手机名单号：{{ id }})</span>
      </div>
      <el-form :model="searchModel"
               label-width="100px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="手机号码：">
              <el-input style="width:100%"
                        size="small"
                        v-model="searchModel.phone"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="起始时间：">
              <el-date-picker :clearable="false"
                              :editable="false"
                              @change="changeBgTime()"
                              placeholder="选择日期时间"
                              style="width: 100%"
                              type="datetime"
                              size="small"
                              v-model="searchModel.bgtime">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="截止时间：">
              <el-date-picker :editable="false"
                              @change="changeEdTime()"
                              onClick="saveEdvVlue()"
                              placeholder="选择日期时间"
                              style="width: 100%"
                              type="datetime"
                              size="small"
                              v-model="searchModel.edtime">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="备注：">
              <el-input style="width:100%"
                        size="small"
                        v-model="searchModel.remark"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <div>
        <!--操作按钮-->
        <vxe-toolbar :custom="{ immediate: true }"
                     export
                     ref="xToolbar"
                     :refresh="{ query: getDataFirstPage }">
          <template v-slot:buttons>
            <el-button type="primary"
                       size="mini"
                       icon="fa fa-search"
                       @click="getDataFirstPage">
              搜索
            </el-button>
            <el-button type="primary"
                       size="mini"
                       icon="fa fa-plus"
                       @click="newInfo">
              新增
            </el-button>

            <el-button type="danger"
                       size="mini"
                       icon="fa fa-trash-o"
                       :disabled="delDisable"
                       @click="delInfo">
              删除
            </el-button>
            <el-button type="danger"
                       size="mini"
                       icon="fa fa-trash-o"
                       @click="delBatSubmit">
              全部删除
            </el-button>
            <!-- <span style="margin: 20px">总数：<span style="color: #409eff">{{ totalnum }}</span></span> -->
          </template>
        </vxe-toolbar>
        <div class="tableHeight">
          <!-- 表格本体 -->
          <vxe-table highlight-hover-row
                     size="small"
                     border
                     row-key
                     :max-height="tableData.length >= 10 ? '95%' : '90%'"
                     show-overflow
                     stripe
                     round
                     auto-resize
                     ref="xTable"
                     row-id="phone"
                     :export-config="{}"
                     :tooltip-config="{ theme: 'light' }"
                     :checkbox-config="{ highlight: true }"
                     @checkbox-change="checkboxChangeEvent"
                     @checkbox-all="checkboxChangeEvent"
                     empty-text="暂无数据"
                     :data="tableData"
                     v-loading="loading">
            <vxe-table-column v-for="(column, index) in tableColumnList"
                              :key="index"
                              v-bind="column">
            </vxe-table-column>
          </vxe-table>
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
      </div>
      <template #footer>
        <el-button @click="close">
          关闭
        </el-button>
      </template>
    </el-dialog>

    <phlstinfoDetailAddOrUpdateDialog ref="phlstinfoDetailAddOrUpdateDialog"
                                      @get-data="getDataFirstPage"
                                      :visible.sync="addphoneFormVisible"
                                      :id="addphoneId"
                                      :type="this.type">
    </phlstinfoDetailAddOrUpdateDialog>
  </div>
</template>
  
  <script>
import {
  phonelistGetlist,
  phonelistDelinfo,
} from "@/api/PhoneList/phlstinfo.js";
import { deepClone, paging } from "@/utils";
import phlstinfoDetailAddOrUpdateDialog from "@/views/PhoneList/components/phlstinfoDetailAddOrUpdateDialog";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "phlstinfo-detail-dialog",
  props: {
    // 弹窗id
    id: {
      type: String,
      default () {
        return false;
      },
    },
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  components: { phlstinfoDetailAddOrUpdateDialog },
  computed: {
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
  },
  watch: {
    async visible (value, oldValue) {
      if (value) {
        /* 初始化时间 */
        var dateNow = new Date();
        dateNow.setDate(dateNow.getDate() - 10);
        var time = new Date('1970-01-01 00:00:00');
        time.setFullYear((new Date()).getFullYear())
        this.searchModel.bgtime = time;
        this.searchModel.edtime = new Date();
        await this.getData();
      }
    },
  },
  data () {
    return {
      // 表格相关
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      searchModel: {
        phone: '',
        bgtime: '',
        edtime: '',
        remark: ''
      },
      totalResult: 0,
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        { type: "checkbox", width: 60 },
        { field: "phone", title: "手机号码", sortable: true, "min-width": 100 },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          "min-width": 140,
        },
        { field: "remark", title: "备注", sortable: true, "min-width": 80 },
      ],
      loading: false,
      type: "",

      totalnum: "",

      addphoneId: "",
      addphoneFormVisible: false,
    };
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    checkboxChangeEvent () {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },
    // 新增消息
    newInfo () {
      this.addphoneId = this.id;
      this.addphoneFormVisible = true;
      this.type = "add";
    },
    // 删除消息（批量）
    delInfo () {
      if (this.selectData.length <= 0) {
        this.$message.error("请选择一行！");
        return;
      }
      const data = this.selectData;
      const lstcode = this.id;
      const phones = [];
      for (let i = 0; i < data.length; i++) {
        phones.push(data[i].phone);
      }
      this.$confirm("确认要删除这" + phones.length + "条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const formData = new FormData();
          formData.append("lstcode", lstcode);
          formData.append("phone", phones);
          const res = await phonelistDelinfo(formData);
          if (res.rspcode === "00000") {
            this.$message.success("删除成功!");
            await this.getData();
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 回到第一页
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 表格获取数据
    async getData () {
      var that = this;
      this.loading = true;
      let params = {}
      params.pageno = this.tablePage.currentPage
      params.pagesize = this.tablePage.pageSize
      params.lstcode = this.id
      params.phone = this.searchModel.phone
      params.remark = this.searchModel.remark
      params.BgDate = this.fomattime(this.searchModel.bgtime);;
      params.EdDate = this.fomattime(this.searchModel.edtime);
      await phonelistGetlist(params).then(async (res) => {
        if (res.rspcode == "00000") {
          this.allTableData = deepClone(res.data);
          this.tableData = paging(
            this.tablePage.currentPage,
            this.tablePage.pageSize,
            this.allTableData
          ).data; // 前端分页
          this.totalResult = parseInt(res.totalnum);
          this.totalnum = res.totalnum;
          this.selectData = [];
        }
        this.loading = false;
      })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 排序
    tableSort ({ order, property }) {
      const tmpAllData = deepClone(
        this.tableData.slice().sort((a, b) => {
          if (order == "asc") {
            return a[property].localeCompare(b[property]);
          } else {
            return b[property].localeCompare(a[property]);
          }
        })
      );
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        tmpAllData
      ).data;
      return sortedData;
    },
    fomattime (dateStr) {
      const date = new Date(dateStr);
      const year = date.getFullYear();
      const month = ("0" + (date.getMonth() + 1)).slice(-2);
      const day = ("0" + date.getDate()).slice(-2);
      const hour = ("0" + date.getHours()).slice(-2);
      const minute = ("0" + date.getMinutes()).slice(-2);
      const second = ("0" + date.getSeconds()).slice(-2);
      const formattedDate = `${year}-${month}-${day} ${hour}:${minute}:${second}`;
      return formattedDate;
    },
    // 全部删除（批量） add by zhy 20230717
    delBatSubmit () {
      var params = {};
      var that = this;
      var phone = "";
      params.BgDate = this.fomattime(this.searchModel.bgtime);;
      params.EdDate = this.fomattime(this.searchModel.edtime);
      params.lstcode = this.id;
      if (this.searchModel.phone) {
        params.phone = this.searchModel.phone;
      } else {
        params.phone = '*';
      }
      if (this.searchModel.remark) {
        params.remark = this.searchModel.remark;
      }
      if (this.totalnum <= 0) {
        this.$message.error("无可删除手机号码！");
      } else {
        that.$confirm("确认要删除这" + this.totalnum + "条记录吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(function () {
            phonelistDelinfo(paramsToFormData(params)).then(res => {
              if (res.rspcode === "00000") {
                that.$message.success(
                  "删除成功" + res.succnum + "条，失败" + res.failnum + "条！"
                );
                that.getData();
              }
              // else {
              //   that.$message.error(res.rspmsg);
              // }
            })
          })
          .catch(function () { });
      }
    },
  },
};
</script>
  
  <style scoped>
>>> .el-dialog__body {
  padding-top: 0;
}
.tableHeight {
  min-height: 20vh;
  max-height: 60vh;
}
</style>
  