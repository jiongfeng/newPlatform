<template>
  <div class="app-container">
    <el-tabs type="card"
             v-model="activeName">
      <el-tab-pane label="机构统计报表"
                   name="0">
        <div v-show="activeName === '0'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8" v-if="isSendentpno == '0'">
                    <el-form-item label="归属机构："
                                  class="sendentpno">
                      <!-- <el-select v-model="searchform.deptid"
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
                                  v-model="searchform.deptid" />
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
                                      :picker-options="showModel.pickerOptions"
                                      style="width: 80%;"></el-date-picker>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>

              <vxe-toolbar :custom="{ immediate: true }"
                           ref="xTable1"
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
                               @click="excelExport1"> 条件导出</el-button>
                  </el-button-group>
                </template>
              </vxe-toolbar>
              <div>
                <div style="min-height:300px">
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
                                v-if="column.field == 'trxdate'">
                        {{trxDateFormat(row.trxdate)}}
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'deptid'">
                        <span :title="depidformatters(row.deptid)"
                              style="color:#337ab7;cursor: pointer;">{{ row.deptid }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span v-html="succcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span v-html="failcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'noncnt'">
                        <span v-html="noncntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'sbmtcnt'">
                        <span>{{ sbmtcntformatters(row) }}</span>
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
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="机构通道报表"
                   name="1">
        <div v-show="activeName === '1'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8" v-if="isSendentpno == '0'">
                    <el-form-item label="归属机构："
                                  class="sendentpno">
                      <!-- <el-select v-model="searchform.deptid"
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
                                  v-model="searchform.deptid" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="通道号："
                                  prop="chnlno">
                      <el-select v-model="searchform.chnlno"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in showModel.channelListOptions"
                                   :key="item.value"
                                   :label="item.value + '-' +item.servno"
                                   :value="item.value">
                        </el-option>
                      </el-select>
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
                                      :picker-options="showModel.pickerOptions"
                                      style="width: 80%;"></el-date-picker>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>

              <vxe-toolbar :custom="{ immediate: true }"
                           export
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
                               @click="excelExport1"> 条件导出</el-button>
                  </el-button-group>
                </template>
              </vxe-toolbar>
              <div>
                <div style="min-height:300px">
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
                    <vxe-table-column v-for="(column, index) in tableColumnList2"
                                      :key="index"
                                      v-bind="column">
                      <template v-slot="{row}"
                                v-if="column.field == 'trxdate'">
                        {{trxDateFormat(row.trxdate)}}
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'deptid'">
                        <span :title="depidformatters(row.deptid)"
                              style="color:#337ab7;cursor: pointer;">{{ row.deptid }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'chnlno'">
                        <span :title="chnlnoformatters(row.chnlno)"
                              style="color:#337ab7;cursor: pointer;">{{ serverchange(row.chnlno) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span v-html="succcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span v-html="failcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'sbmtcnt'">
                        <span>{{ sbmtcntformatters(row) }}</span>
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
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="机构渠道报表"
                   name="2">
        <div v-show="activeName === '2'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8" v-if="isSendentpno == '0'">
                    <el-form-item label="归属机构："
                                  class="sendentpno">
                      <!-- <el-select v-model="searchform.deptid"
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
                                  v-model="searchform.deptid" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="渠道名称："
                                  prop="inchnl">
                      <el-select v-model="searchform.inchnl"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in showModel.ChanListOption"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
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
                                      :picker-options="showModel.pickerOptions"
                                      style="width: 80%;"></el-date-picker>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>

              <vxe-toolbar :custom="{ immediate: true }"
                           export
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
                               @click="excelExport2"> 条件导出</el-button>
                  </el-button-group>
                </template>
              </vxe-toolbar>
              <div>
                <div style="min-height:300px">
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
                    <vxe-table-column v-for="(column, index) in tableColumnList3"
                                      :key="index"
                                      v-bind="column">
                      <template v-slot="{row}"
                                v-if="column.field == 'trxdate'">
                        {{trxDateFormat(row.trxdate)}}
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'deptid'">
                        <span :title="depidformatters(row.deptid)"
                              style="color:#337ab7;cursor: pointer;">{{ row.deptid }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'inchnl'">
                        <span :title="inchnlformatters(row.inchnl)"
                              style="color:#337ab7;cursor: pointer;">{{ row.inchnl }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span v-html="succcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span v-html="failcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'noncnt'">
                        <span v-html="noncntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'sbmtcnt'">
                        <span>{{ sbmtcntformatters(row) }}</span>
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
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="机构产品报表"
                   name="3">
        <div v-show="activeName === '3'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8" v-if="isSendentpno == '0'">
                    <el-form-item label="归属机构："
                                  class="sendentpno">
                      <!-- <el-select v-model="searchform.deptid"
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
                                  v-model="searchform.deptid" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="产品："
                                  prop="prdtid">
                      <el-select v-model="searchform.prdtid"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in showModel.productListOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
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
                                      :picker-options="showModel.pickerOptions"
                                      style="width: 80%;"></el-date-picker>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>

              <vxe-toolbar :custom="{ immediate: true }"
                           export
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
                               @click="excelExport2"> 条件导出</el-button>
                  </el-button-group>
                </template>
              </vxe-toolbar>
              <div>
                <div style="min-height:300px">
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
                    <vxe-table-column v-for="(column, index) in tableColumnList4"
                                      :key="index"
                                      v-bind="column">
                      <template v-slot="{row}"
                                v-if="column.field == 'trxdate'">
                        {{trxDateFormat(row.trxdate)}}
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'sbmtcnt'">
                        <span>{{ sbmtcntformatters(row) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'deptid'">
                        <span :title="depidformatters(row.deptid)"
                              style="color:#337ab7;cursor: pointer;">{{ row.deptid }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'prdtid'">
                        <span>{{ prdtidformatters(row.prdtid) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span v-html="succcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span v-html="failcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'noncnt'">
                        <span v-html="noncntFormat(row)"></span>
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
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="机构接口报表"
                   name="4">
        <div v-show="activeName === '4'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8" v-if="isSendentpno == '0'">
                    <el-form-item label="归属机构："
                                  class="sendentpno">
                      <!-- <el-select v-model="searchform.deptid"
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
                                  v-model="searchform.deptid" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="提交方式："
                                  prop="inftp">
                      <el-select v-model="searchform.inftp"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in inftypeListOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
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
                                      :picker-options="showModel.pickerOptions"
                                      style="width: 80%;"></el-date-picker>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>

              <vxe-toolbar :custom="{ immediate: true }"
                           export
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
                               @click="excelExport3"> 条件导出</el-button>
                  </el-button-group>
                </template>
              </vxe-toolbar>
              <div>
                <div style="min-height:300px">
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
                    <vxe-table-column v-for="(column, index) in tableColumnList5"
                                      :key="index"
                                      v-bind="column">
                      <template v-slot="{row}"
                                v-if="column.field == 'trxdate'">
                        {{trxDateFormat(row.trxdate)}}
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'sbmtcnt'">
                        <span>{{ sbmtcntformatters(row) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'deptid'">
                        <span :title="depidformatters(row.deptid)"
                              style="color:#337ab7;cursor: pointer;">{{ row.deptid }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'inftp'">
                        <span v-if="row.inftp === '0'">接口</span>
                        <span v-else-if="row.inftp === '1'">页面</span>
                        <span v-else>{{ row.inftp }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span v-html="succcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span v-html="failcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'noncnt'">
                        <span v-html="noncntFormat(row)"></span>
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
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="机构运营商报表"
                   name="5">
        <div v-show="activeName === '5'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8" v-if="isSendentpno == '0'">
                    <el-form-item label="归属机构："
                                  class="sendentpno">
                      <!-- <el-select v-model="searchform.deptid"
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
                                  v-model="searchform.deptid" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="运营商："
                                  prop="teletp">
                      <el-select v-model="searchform.teletp"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in teletpOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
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
                                      :picker-options="showModel.pickerOptions"
                                      style="width: 80%;"></el-date-picker>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>

              <vxe-toolbar :custom="{ immediate: true }"
                           export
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
                               @click="excelExport1"> 条件导出</el-button>
                  </el-button-group>
                </template>
              </vxe-toolbar>
              <div>
                <div style="min-height:300px">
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
                    <vxe-table-column v-for="(column, index) in tableColumnList6"
                                      :key="index"
                                      v-bind="column">
                      <template v-slot="{row}"
                                v-if="column.field == 'trxdate'">
                        {{trxDateFormat(row.trxdate)}}
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'deptid'">
                        <span :title="depidformatters(row.deptid)"
                              style="color:#337ab7;cursor: pointer;">{{ row.deptid }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'sbmtcnt'">
                        <span>{{ sbmtcntformatters(row) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'teletp'">
                        <span v-if="row.teletp == '0'">未知</span>
                        <span v-else>{{ teletpformatter(row.teletp) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span v-html="succcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span v-html="failcntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'noncnt'">
                        <span v-html="noncntFormat(row)"></span>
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
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
    <!-- <institution-dialog ref="institutionDialog"
                        :visible.sync="entpFormVisible"
                        @selected-items="updateSelectedItem" /> -->
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import { getchnllist } from "@/api/stschnldailyquery";
import { getcustomerlist, getentp, deptidgetLst, sendLnchRdsAg, chnlnogetLst, PrdtgetLst, InfgetLst } from "@/api/statistics";
import {
  getLst as getLst1,
} from "@/api/basicSetting";
import { paramsToFormData } from "@/utils/tools";
import lnchRdsAgDialog from "./components/lnchRdsAgDialog";
import store from "@/store";
import institutionDialog from '@/views/Theremanage/components/institutionDialog.vue';
import { stsentpdailyquery_excel, stsinchnldailyquery_excel, stsinftpdailyquery_excel } from "@/utils/url";
import { getinchList } from "@/api/commonApi";
import { getproductinfo } from "@/api/product.js"
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"
import { getuserstat } from "@/api/SMSaccoung/user"    // update by csm 20240122
import { getEntpInfo } from "@/api/account"  // update by csm 20240122
// import bconttplbDialog from "./components/bconttplbDialog.vue";

export default {
  name: "twicejournal",
  components: { lnchRdsAgDialog, institutionDialog, Treeselect },

  data () {
    var that = this;
    return {
      activeName: "0",
      selectedCondition: null,
      tableColumnList1: [
        { field: "trxdate", title: "日期" },
        { field: "deptid", title: "机构" },
        { field: "sbmtcnt", title: "提交总数" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量", type: 'html' },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功(率)" },
        { field: "failcnt", title: "失败(率)" },
        { field: "feetocnt", title: "超时总量", visible: false },
      ],
      tableColumnList2: [
        { field: "trxdate", title: "日期" },
        { field: "deptid", title: "机构" },
        { field: "chnlno", title: "通道" },
        { field: "sbmtcnt", title: "提交总数" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量", type: 'html' },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功(率)" },
        { field: "failcnt", title: "失败(率)" },
        { field: "feetocnt", title: "超时总量", visible: false },
      ],
      tableColumnList3: [
        { field: "trxdate", title: "日期" },
        { field: "deptid", title: "机构" },
        { field: "inchnl", title: "渠道" },
        { field: "sbmtcnt", title: "提交总数" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量", type: 'html' },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功(率)" },
        { field: "failcnt", title: "失败(率)" },
        { field: "feetocnt", title: "超时总量", visible: false },
      ],
      tableColumnList4: [
        { field: "trxdate", title: "日期" },
        { field: "deptid", title: "机构" },
        { field: "prdtid", title: "产品" },
        { field: "sbmtcnt", title: "提交总数" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量", type: 'html' },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功(率)" },
        { field: "failcnt", title: "失败(率)" },
        { field: "feetocnt", title: "超时总量", visible: false },
      ],
      tableColumnList5: [
        { field: "trxdate", title: "日期" },
        { field: "deptid", title: "机构" },
        { field: "inftp", title: "提交方式" },
        { field: "sbmtcnt", title: "提交总数" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量", type: 'html' },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功(率)" },
        { field: "failcnt", title: "失败(率)" },
        { field: "feetocnt", title: "超时总量", visible: false },
      ],
      tableColumnList6: [
        { field: "trxdate", title: "日期" },
        { field: "deptid", title: "机构" },
        { field: "teletp", title: "运营商" },
        { field: "sbmtcnt", title: "提交总数" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量", type: 'html' },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功(率)" },
        { field: "failcnt", title: "失败(率)" },
        { field: "feetocnt", title: "超时总量", visible: false },
      ],
      teletpOptions: [],
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      //当前页数
      searchform: {
        deptid: null,
        custno: '',
        bgtime: '',
        edtime: '',
        inchnl: '',
        prdtid: '',
        inftp: '',
        teletp: '',
        chnlno: ''
      },
      showModel: {
        entpList: [],
        customerListOptions: [
          { value: " ", label: "无" }, // 增加‘无’选项 add by czd 2020/6/17
          { value: "*", label: "*-所有用户" }
        ],
        daterange: [new Date().setDate(new Date().getDate() - 10), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        item: '1',
        custnos: '',
        channelListOptions: [],//通道列表 add by zhy 20230804
        ChanListOption: [],//渠道列表 add by zhy 20230804
        productListOptions: [],//产品列表 add by zhy 20230804
      },

      lnchRdsAgDialogVisible: false,
      lnchRdsAgDialogOptions: {},
      SumTp: 'D',
      // entpFormVisible: false,
      tableData: [],
      totalResult: 0,
      loading: false,
      inftypeListOptions: [{
        value: "0",
        label: "接口"
      },
      {
        value: "1",
        label: "页面"
      }],
      totaldata: '',
      entpnolist: [],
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
      isSendentpno: ''                              // add by csm 20240122
    };
  },
  computed: {
    ...mapGetters([
      'agentid'
    ]),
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
    formatCharToDateTime () {
      return (data) => {
        if (data) {
          return data.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
        }
        return data;
      }
    },
    // 格式化业务表格成功率
    succcntFormat () {
      return (row) => {
        if ((parseInt(row.feesucccnt)) == '0') {
          return 0;
        } else {
          return ((parseInt(row.feesucccnt) / (parseInt(row.feesucccnt) + parseInt(row.feefailcnt) + parseInt(row.feenoncnt))) * 100).toFixed(2) + '%';
        }
      }
    },
    // 格式化业务表格失败率
    failcntFormat () {
      return (row) => {
        if ((parseInt(row.feefailcnt)) == '0') {
          return 0;
        } else {
          return ((parseInt(row.feefailcnt) / (parseInt(row.feesucccnt) + parseInt(row.feefailcnt) + parseInt(row.feenoncnt))) * 100).toFixed(2) + "%";
        }
      }
    },
    // 格式化业务表格未知率
    noncntFormat () {
      return (row) => {
        let data = row.noncnt
        let totalnums = parseInt(row.succcnt) + parseInt(row.failcnt) + parseInt(row.noncnt)
        if (totalnums == '0') {
          return data.toLocaleString()
        } else {
          if (parseInt(data) / totalnums == 1) {
            return data.toLocaleString()
          } else {
            return data.toLocaleString() + "(<span style='color:#F56C6C;'>" + ((parseInt(data) / (parseInt(row.succcnt) + parseInt(row.failcnt) + parseInt(row.noncnt))) * 100).toFixed(2) + "%</span>)"
          }
        }
      }
    },
    //提交总数
    sbmtcntformatters () {
      return (row) => {
        return parseInt(row.feesucccnt) + parseInt(row.feefailcnt) + parseInt(row.feenoncnt)
      }
    },
    //机构格式转换
    depidformatters (row) {
      const map = new Map();
      this.showModel.entpList.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    },
    //通道格式转换
    chnlnoformatters (row) {
      const map = new Map();
      this.showModel.channelListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    serverchange (data) {
      const map = new Map();
      this.showModel.channelListOptions.forEach(item => {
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
    //渠道格式转换
    inchnlformatters (row) {
      const map = new Map();
      this.showModel.ChanListOption.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //产品转换
    prdtidformatters (row) {
      const map = new Map();
      this.showModel.productListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    teletpformatter (row) {
      const map = new Map();
      this.teletpOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    }
  },
  watch: {
    activeName (newVal, oldVal) {
      this.totaldata = ''
      this.getData()
    }
  },
  async mounted () {
    this.getEntpNo()
    this.getOrgList()
    this.getData()
    this.getCustomerList('')
    this.getChnlLst()
    this.getinchList()
    this.getPrdtList()
    this.getLst1()
    // this.getEntpNolist()
    this.userMessage()                         // add by csm 20240123
  },
  methods: {
    //获取列表 add by zhy 20230704
    async getEntpNolist () {
      await getEntpList().then(res => {
        if (this.agentid !== 'E0001') {
          this.searchform.deptid = res.data[0].entpid + res.data[0].entpname
        }
      })
    },
    // 获取用户的信息            add by csm 20240122
    async userMessage() {
      const res = await getuserstat()                     // add by csm 20240122 获取该用户的个人信息
      getEntpInfo(res.agentid).then((res) => {
          this.isSendentpno = res.entptype                  // add by csm 20240122 获取机构类型
        })
    },
    /* 企业客户选择变更事件 */
    agentChange (data) {
      this.getCustomerList(data)
      this.searchform.custno = '';
    },
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
    },
    changeTable (value) {
      this.tableData = []
      this.getData()
    },
    //日统计
    getDayLst () {
      this.tablePage.currentPage = 1
      this.SumTp = 'D'
      this.getData()
    },
    //  月统计
    getMonLst () {
      this.tablePage.currentPage = 1
      this.SumTp = 'M'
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
    // 重推流水
    toErdsquery (row) {
      this.$router.push({ name: "状态报告重推流水", params: { custno: row.CustNo, trxdate: row.trxdate } })
    },
    /* 导出机构统计报表、机构通道报表、机构运营商报表 */
    excelExport1 () {
      var bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      var eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var SumTp = ""; //新增导出统计类型（月统计/日统计）add by syb 20210406
      var totaldatas = '';
      var deptid = "";
      var chnlno = "";
      var teletp = "";
      if (this.SumTp) {
        SumTp = this.SumTp
      } else {
        SumTp = "D";
      }
      if (this.searchform.deptid) {
        deptid = this.searchform.deptid;
      }
      if (this.activeName == '0') {
        chnlno = "*";
        teletp = "*";
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
          tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
          window.location.href = stsentpdailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&DeptId=' + deptid + '&ChnlNo=' + chnlno + '&TeleTp=' + teletp + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
        } else { // 无数据不让导出 edit by sys 20210825
          this.$message.error('报表无数据');
        }
      } else if (this.activeName == '1') {
        if (this.searchform.chnlno) {
          chnlno = this.searchform.chnlno;
        }
        teletp = "*";
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
          tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
          window.location.href = stsentpdailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&DeptId=' + deptid + '&ChnlNo=' + chnlno + '&TeleTp=' + teletp + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
        } else { // 无数据不让导出 edit by sys 20210825
          this.$message.error('报表无数据');
        }
      } else if (this.activeName == '5') {
        if (this.searchform.teletp) {
          teletp = this.searchform.teletp;
        }
        chnlno = "*";
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
          tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
          window.location.href = stsentpdailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&DeptId=' + deptid + '&ChnlNo=' + chnlno + '&TeleTp=' + teletp + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
        } else { // 无数据不让导出 edit by sys 20210825
          this.$message.error('报表无数据');
        }
      }
    },
    /* 导出机构渠道报表、机构产品报表 */
    excelExport2 () {
      var bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      var eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var SumTp = ""; //新增导出统计类型（月统计/日统计）add by syb 20210406
      var totaldatas = '';
      var deptid = "";
      var inchnl = "";
      var prdtid = "";
      if (this.SumTp) {
        SumTp = this.SumTp;
      } else {
        SumTp = "D";
      }
      if (this.searchform.deptid) {
        deptid = this.searchform.deptid;
      }
      if (this.activeName == '2') {
        if (this.searchform.inchnl) {
          inchnl = this.searchform.inchnl;
        }
        prdtid = "*";
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
          tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
          window.location.href = stsinchnldailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&DeptId=' + deptid + '&InChnl=' + inchnl + '&PrdtId=' + prdtid + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
        } else { // 无数据不让导出 edit by sys 20210825
          this.$message.error('报表无数据');
        }
      } else if (this.activeName == '3') {
        if (this.searchform.prdtid) {
          prdtid = this.searchform.prdtid;
        }
        inchnl = "*";
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
          tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
          window.location.href = stsinchnldailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&DeptId=' + deptid + '&InChnl=' + inchnl + '&PrdtId=' + prdtid + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
        } else { // 无数据不让导出 edit by sys 20210825
          this.$message.error('报表无数据');
        }
      }
    },
    /* 导出机构接口报表 */
    excelExport3 () {
      var bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      var eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var SumTp = ""; //新增导出统计类型（月统计/日统计）add by syb 20210406
      var totaldatas = '';
      var deptid = "";
      var inftp = "";
      if (this.SumTp) {
        SumTp = this.SumTp;
      } else {
        SumTp = "D";
      }
      if (this.searchform.deptid) {
        deptid = this.searchform.deptid;
      }
      if (this.searchform.inftp) {
        inftp = this.searchform.inftp;
      }
      // 添加汇总数据
      if (this.totaldata) {
        var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
        tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
        tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
        totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
        window.location.href = stsinftpdailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&DeptId=' + deptid + '&InfTp=' + inftp + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
      } else { // 无数据不让导出 edit by sys 20210825
        this.$message.error('报表无数据');
      }
    },
    // 失败重推
    failLnchRdsAg (custno, msgdate, eRdsCnt) {
      if (msgdate === undefined) {
        msgdate = new Date().format("Ymd");
      }
      this.$confirm('账号【' + custno + '】在' + this.formatCharToDateTime(msgdate) + '的短信，共有' + eRdsCnt + '条状态报告推送失败，确认要重新推送么？', '失败重推', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        let params = {
          custno: custno,
          msgdate: msgdate,
          isall: 0
        }
        const res = await sendLnchRdsAg(paramsToFormData(params))
        if (res.rspcode == '00000') {
          if (res.HostCode == '000000') {
            this.$message.success('指令发送成功,请等待程序异步推送');
          } else {
            this.$message.error(res.HostMsg);
          }
        }
      }).catch(() => {

      })
    },
    // 全部重推
    showLnchRdsAgModel (custno, msgdate, isall) {
      let obj = {}
      obj.custno = custno
      obj.msgdate = msgdate
      obj.isall = isall
      obj.customerListOptions = this.showModel.customerListOptions
      this.lnchRdsAgDialogOptions = obj
      this.lnchRdsAgDialogVisible = true
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    async getData () {
      this.loading = true;
      let params = {};

      switch (this.activeName) {
        case '0':
          params.ChnlNo = '*';
          params.TeleTp = '*';
          break;
        case '1':
          params.TeleTp = '*';
          if (this.searchform.chnlno) params.ChnlNo = this.searchform.chnlno;
          break;
        case '2':
          params.PrdtId = '*';
          if (this.searchform.inchnl) params.InChnl = this.searchform.inchnl;
          break;
        case '3':
          params.InChnl = '*';
          if (this.searchform.prdtid) params.PrdtId = this.searchform.prdtid;
          break;
        case '4':
          if (this.searchform.inftp) params.InfTp = this.searchform.inftp;
          break;
        case '5':
          params.ChnlNo = '*';
          if (this.searchform.teletp) params.TeleTp = this.searchform.teletp;
          break;
      }
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      params.BgDate = new Date(this.showModel.daterange[0]).format('Ymd');
      params.EdDate = new Date(this.showModel.daterange[1]).format('Ymd');
      if (this.SumTp) params.SumTp = this.SumTp;
      if (this.searchform.deptid) {
        var parts = this.searchform.deptid.split("-");
        params.DeptId = parts[0];
      }
      switch (this.activeName) {
        case '0':
          deptidgetLst(params).then(res => {
            this.handleResponse(res);
          })
          break;
        case '1':
          deptidgetLst(params).then(res => {
            this.handleResponse(res);
          })
          break;
        case '2':
          PrdtgetLst(params).then(res => {
            this.handleResponse(res);
          })
          break;
        case '3':
          PrdtgetLst(params).then(res => {
            this.handleResponse(res);
          })
          break;
        case '4':
          InfgetLst(params).then(res => {
            this.handleResponse(res);
          })
          break;
        case '5':
          deptidgetLst(params).then(res => {
            this.handleResponse(res);
          })
          break;
      }
      this.loading = false;
    },
    handleResponse (res) {
      if (res.rspcode === "00000") {
        this.totalResult = Number(res.TtlCnt);
        this.tableData = res.Ds1;
        this.totaldata = res.Ds1[res.Ds1.length - 1];
      } else {
        this.messages.error(res.rspmsg); // 使用 messages 对象
      }
    },
    async getCustomerList (entpid) {
      if (entpid == '') {
        this.showModel.customerListOptions = [{ value: '*', label: '*-汇总' }]
      } else {
        this.showModel.customerListOptions = []
      }
      var parts = entpid.split("-");
      var result = parts[0];
      const res = await getcustomerlist(paramsToFormData({ 'entpno': result }))
      if (res.rspcode === "00000") {
        var data = res.data;
        for (var i = 0; i < data.length; i++) {
          if (data[i].state === "0") {
            this.showModel.customerListOptions.push({
              value: data[i].custno,
              label: data[i].custno + '-' + data[i].custname
            });
          } else {
            this.showModel.customerListOptions.push({
              value: data[i].custno,
              label: data[i].custno + '(已停用)' + '-' + data[i].custname
            });
          }
          this.showModel.custnos = this.showModel.custnos + "," + data[i].custno;
        }
        this.showModel.custnos = this.showModel.custnos.trim();
      }
      /*短信账号数据显示   note by zhl*/
      if (data.length == 1) {
        this.showModel.custno = data[0].custno;
      } else {
        this.showModel.custno = "";
      }
    },
    //获取通道
    async getChnlLst () {
      this.showModel.channelListOptions = []
      const chnl = await getchnllist()
      for (let i = 0; i < chnl.data.length; i++) {
        this.showModel.channelListOptions.push({
          value: chnl.data[i].chnlno, label: chnl.data[i].chnlno + '-' + chnl.data[i].chnlname,
          servno: chnl.data[i].servno
        })
      }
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

    /* 获取产品 */
    getPrdtList () {
      this.showModel.productListOptions = [];
      getproductinfo().then(res => {
        var data = res.data;
        for (var i = 0; i < data.length; i++) {
          if (data[i].state === "0") {
            var option = { value: data[i].prdtid, label: data[i].prdtid + '-' + data[i].prdtname };
            this.showModel.productListOptions.push(option);
          }
        }
      })
    },
    //获取运营商列表 add by zhy 20230714
    async getLst1 () {
      var phonesetvalue = [];
      var phonesetlabel = [];
      this.teletpOptions = [];
      const res = await getLst1();
      let data = res.data;
      for (var i = 0; i < data.length; i++) {
        if (data[i].telecom === "mobile") {
          phonesetvalue[i] = "1";
          phonesetlabel[i] = '移动';
        } else if (data[i].telecom === "unicom") {
          phonesetvalue[i] = "2";
          phonesetlabel[i] = '联通';
        } else if (data[i].telecom === "telecom") {
          phonesetvalue[i] = "3";
          phonesetlabel[i] = '电信';
        } else if (data[i].telecom === "vir") {
          phonesetvalue[i] = "4";
          phonesetlabel[i] = '虚拟运营商';
        } else if (data[i].telecom === "iot") {
          phonesetvalue[i] = "5";
          phonesetlabel[i] = '物联网';
        } else if (data[i].telecom === "all") {
          phonesetvalue[i] = "0";
          phonesetlabel[i] = '全网';
        }
        if (data[i].state === "0") {
          this.teletpOptions.push({ value: phonesetvalue[i], label: phonesetlabel[i] });
        } else {
          this.teletpOptions.push({ value: phonesetvalue[i], label: phonesetlabel[i] + '(已停用)' });
        }
      }
    },

    // 获取机构列表
    async getOrgList () {
      // this.showModel.entpNoOptions = await getEntpNoLst();
      await getEntpList().then(res => {
        this.showModel.entpList = res.data;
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
.vxe-table .vxe-footer--column.col-red {
  background-color: red;
  color: red;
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
