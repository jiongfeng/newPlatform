<template>
  <div class="listBox">
    <el-collapse accordion
                 v-model="activeNames">
      <el-collapse-item name="1">
        <template slot="title">
          <div id="titleIcon">
            <h3 :style={backgroundColor:bgccolor}
                v-if="title2 === 'MT短信'"
                style="color: #333333"><i class="el-icon-setting"></i>{{title2}}</h3>
            <h3 :style={backgroundColor:bgccolor}
                v-else
                style="color: white"><i class="el-icon-setting"></i>{{title2}}</h3>
          </div>

        </template>

        <div v-if="title2 === 'MT发送队列'"
             style="max-height: 200px; overflow-y: auto;"
             class="delUnderline">
          <el-table :data="data"
                    stripe
                    :header-cell-style="{padding: '5px'}"
                    :cell-style="{padding: '5px'}"
                    :show-header="false"
                    style="width: 100%">
            <el-table-column prop="chnlnm">
              <template slot-scope="scope">
                <div>通道队列： {{ scope.row.chnlnm }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="chnllen">
              <template slot-scope="scope">
                <div style="font-weight: 600;color: #333333">{{ scope.row.chnllen }}</div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-else
             class="delUnderline">
          <el-table :data="data"
                    stripe
                    :header-cell-style="{padding: '5px'}"
                    :cell-style="{padding: '5px'}"
                    :show-header="false"
                    style="width: 100%">
            <el-table-column prop="name">
              <template slot-scope="scope">
                <el-button type="primary"
                           size="mini"
                           v-if="scope.row.name === '机构队列'"
                           @click="getCustNoLst(scope.row)">{{scope.row.name}}</el-button>
                <div v-else>{{scope.row.name}}</div>
              </template>
            </el-table-column>
            <el-table-column prop="value">
              <template slot-scope="scope">
                <span v-if="scope.row.name === '返回序号:'"
                      style="background-color:#45b6af;padding: 0 6px;color: #fff;width: 28px">{{scope.row.value}}</span>
                <span v-else
                      style="font-weight: 600;color: #333333">{{scope.row.value}}</span>
              </template>
            </el-table-column>
          </el-table>

          <el-dialog title="提示"
                     :visible.sync="dialogVisible"
                     width="30%">
            <template>
              <el-table :data="tableData"
                        stripe
                        :header-cell-style="{padding: '5px'}"
                        :cell-style="{padding: '5px'}"
                        style="width: 100%">
                <el-table-column prop="shortmessagename"
                                 label="短信账号">
                </el-table-column>
                <el-table-column prop="length"
                                 label="队列长度">
                </el-table-column>
                <el-table-column fixed="right"
                                 label="操作"
                                 width="100"
                                 align="center">
                  <template slot-scope="scope">
                    <i class="el-icon-delete"
                       @click="del(scope.row)"></i>
                    <i class="el-icon-close"
                       @click="fulldel(scope.row)"></i>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </el-dialog>
        </div>

      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script>
import { getCustNoList } from "@/utils/commonRequests";
import { delCustRptList, delListAndChgConf } from "@/api/monitoringPlatform";
export default {
  name: "listBox",
  props: ['data', 'title2', 'bgccolor'],
  data () {
    return {
      activeNames: ['1'],
      dialogVisible: false,
      tableData: [],
    };
  },
  created () {
  },
  methods: {
    del (item) {
      this.$confirm('确定要清除短信账号(' + item.shortmessagename + ')的状态报告队列吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const formData = new FormData()
        formData.append('custrpt', item.custno)
        delCustRptList(formData).then(res => {
          this.$emit('del', true)
          this.$message({
            type: 'success',
            message: '删除成功!'
          });
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },
    fulldel (item) {
      this.$confirm('确定要清除短信账号(' + item.shortmessagename + ')的状态报告队列，并将短信账号设置为不需要状态报告吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const formData = new FormData()
        formData.append('custrpt', item.custno)
        delListAndChgConf(formData).then(res => {
          this.$emit('del', true)
          this.$message({
            type: 'success',
            message: '删除成功!'
          });
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },
    async getCustNoLst (item) {
      this.tableData = []
      const list = await getCustNoList()

      for (let i = 0; i < list.length; i++) {
        if (list[i].value === item.key) {
          this.tableData.push({
            'shortmessagename': list[i].label,
            'length': item.length,
            'custno': list[i].value
          })
        }
      }
      this.dialogVisible = true
    }
  }
}
</script>

<style scoped>
.listBox {
  margin-top: 10px;
}
.listBox i {
  margin-right: 10px;
  padding-left: 10px;
}
.listBox h3 {
  width: 100%;
  font-size: 18px;
  font-weight: 300;
  color: white;
}
.listBox span {
  margin-left: 10px;
  display: inline-block;
  width: 40%;
  font-size: 14px;
  color: #333333;
}
#titleIcon {
  width: 100%;
}
/deep/ .el-collapse-item__arrow.is-active {
  display: none;
}
/deep/ .el-collapse-item__arrow,
.el-tabs__nav {
  display: none;
}
/deep/ .el-collapse-item__header {
  line-height: 40px;
}
/deep/ .el-table th.is-leaf,
.el-table td {
  border-bottom: none;
}
.delUnderline >>> .el-table__row > td {
  /* 去除表格线 */
  border: none;
}
.delUnderline >>> .el-table::before {
  /* 去除下边框 */
  height: 0;
}
/deep/.el-dialog__body {
  padding-top: 10px;
}
/deep/ .el-collapse-item__content {
  padding-bottom: 5px;
}
/deep/ .el-collapse {
  border-top: none;
  border-bottom: none;
}
/deep/ .el-table__fixed-right::before {
  background-color: #fff;
}
</style>
