<template>
  <div class="app-container">
    <div v-show="label === '机构提交'">
      <div>
        <el-table
          :data="tableList.slice((currentPage-1)*PageSize,currentPage*PageSize)"
          :default-sort = "{prop: ['custno','smscnt','rectime'], order: 'descending'}"
          border
          stripe
          :header-cell-style="{padding: '5px'}"
          :cell-style="{padding: '5px'}"
          style="width: 100%" >
          <el-table-column prop="custno" label="机构" sortable>
            <template slot-scope="scope">
              <div v-html="custnoFormatter(scope.row.custno)">
                {{ scope.row.custno }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="smscnt" label="计费次（次数/s）" sortable>
          </el-table-column>
          <el-table-column prop="rectime" label="时间"> </el-table-column>
        </el-table>
      </div>
      <div class="paging">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page.sync="currentPage"
          :page-size="PageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="tableList.length">
        </el-pagination>
      </div>
    </div>
    <div v-show="label === '通道发送'">
      <div>
        <el-table
          :data="tableList.slice((currentPage-1)*PageSize,currentPage*PageSize)"
          :default-sort = "{prop: ['chnlno','smscnt','costttl','queue','rectime'], order: 'descending'}"
          border
          stripe
          :header-cell-style="{padding: '5px'}"
          :cell-style="{padding: '5px'}"
          style="width: 100%">
          <el-table-column prop="chnlno" label="机构" sortable>
            <template slot-scope="scope">
              <div v-html="chnlnoFormatter(scope.row.chnlno)">
                {{ scope.row.chnlno }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="smscnt" label="计费次（次数/s）" sortable>
          </el-table-column>
          <el-table-column prop="costttl" label="计费平均耗时" sortable>
            <template slot-scope="scope">
              <div v-html="costttlFormatter(scope.row)">
                {{ scope.row.costttl }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="queue" label="队列长度" sortable> </el-table-column>
          <el-table-column prop="rectime" label="时间"> </el-table-column>
        </el-table>
      </div>
      <div class="paging">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page.sync="currentPage"
          :page-size="PageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="tableList.length">
        </el-pagination>
      </div>
    </div>
    <div v-show="label === '状态返回'">
      <div>
        <el-table
          :data="tableList.slice((currentPage-1)*PageSize,currentPage*PageSize)"
          :default-sort = "{prop: ['chnlno','smscnt','costttl','rectime'], order: 'descending'}"
          border
          stripe
          :header-cell-style="{padding: '5px'}"
          :cell-style="{padding: '5px'}"
          style="width: 100%">
          <el-table-column prop="chnlno" label="机构" sortable>
            <template slot-scope="scope">
              <div v-html="chnlnoFormatter(scope.row.chnlno)">
                {{ scope.row.chnlno }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="smscnt" label="计费次（次数/s）" sortable>
          </el-table-column>
          <el-table-column prop="costttl" label="计费平均耗时" sortable>
            <template slot-scope="scope">
              <div v-html="costttlFormatter(scope.row)">
                {{ scope.row }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="rectime" label="时间"> </el-table-column>
        </el-table>
      </div>
      <div class="paging">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page.sync="currentPage"
          :page-size="PageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="tableList.length">
        </el-pagination>
      </div>
    </div>
    <div v-show="label === '状态推送'">
      <div>
        <el-table
          :data="tableList.slice((currentPage-1)*PageSize,currentPage*PageSize)"
          :default-sort = "{prop: ['custno','smscnt','costttl','queue','rectime'], order: 'descending'}"
          border
          stripe
          :header-cell-style="{padding: '5px'}"
          :cell-style="{padding: '5px'}"
          style="width: 100%">
          <el-table-column prop="custno" label="机构" sortable>
            <template slot-scope="scope">
              <div v-html="custnoFormatter(scope.row.custno)">
                {{ scope.row.custno }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="smscnt" label="计费次（次数/s）" sortable>
          </el-table-column>
          <el-table-column prop="costttl" label="计费平均耗时" sortable>
            <template slot-scope="scope">
              <div v-html="costttlFormatter(scope.row)">
                {{ scope.row }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="queue" label="队列长度" sortable> </el-table-column>
          <el-table-column prop="rectime" label="时间"> </el-table-column>
        </el-table>
      </div>
      <div class="paging">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page.sync="currentPage"
          :page-size="PageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="tableList.length">
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
  export default {
    name: "timeSharingTable",
    props: ["label", "tableList", "options", "timeData"],
    data() {
      return {
        currentPage1: '',
        // 默认显示第几页
        currentPage:1,
        // 默认每页显示的条数（可修改）
        PageSize:10,
      }
    },
    methods: {
      custnoFormatter(item) {
        for (let i = 0; i < this.options.length; i++) {
          if (item === this.options[i].custno) {
            return item + "-" + this.options[i].custname;
          }
        }
      },
      chnlnoFormatter(item) {
        for (let i = 0; i < this.options.length; i++) {
          if (item === this.options[i].chnlno) {
            return item + "-" + this.options[i].chnlname;
          }
        }
      },
      costttlFormatter(item) {
        // this.timeData === '1970-01-01' 叉掉日期默认1970-01-01
        if (this.timeData === new Date().format('Y-m-d') || this.timeData === '1970-01-01') {
          return item.costttl
        } else {
          let value = item.costttl / item.smscnt
          return this.getnum(value)
        }
      },
      handleSizeChange(val) {
        // 改变每页显示的条数
        this.PageSize=val
        // 注意：在改变每页显示的条数时，要将页码显示到第一页
        this.currentPage=1
      },
      handleCurrentChange(val) {
        // 改变默认的页数
        this.currentPage=val
      },
      getnum(num){
        num = String(num)
        if (num.indexOf('.') === -1) {
          return num
        } else {
          return num.substring(0,num.indexOf(".")+3);
        }
      }
    }
  }
</script>

<style scoped>

</style>
