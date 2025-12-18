<template>
  <div>
    <el-dialog :title="
        formModel.type == 'add'
          ? '新增账号信息'
          : formModel.type == 'update'
          ? '修改账号信息'
          : '浏览账号信息'
      "
               :visible="visible"
               custom-class="user-add-or-update-dialog"
               :close-on-click-modal="false"
               @close="close">
      <div class="user-add-or-update-content"
           v-loading="showModel.loading">
        <div style="padding: 10px 0"
             v-show="formModel.type != 'add'">
          <el-row>
            <el-col :span="8">
              <el-row>
                <el-col :span="24">
                  <span style="line-height: 22px">
                    <i class="fa fa-user"></i>&nbsp;&nbsp;账号：{{
                      formModel.custno
                    }}-{{ formModel.custname }}
                  </span>
                </el-col>
                <el-col :span="24">
                  <span style="line-height: 22px">
                    <i class="fa fa-lock"></i>&nbsp;&nbsp;密码：{{
                      formModel.custscrt
                    }}
                  </span>
                </el-col>
                <el-col :span="24">
                  <span style="line-height: 22px">
                    <i class="fa fa-sitemap"></i>&nbsp;&nbsp;归属机构：{{
                      showModel.agentShow
                    }}
                  </span>
                </el-col>
              </el-row>
            </el-col>
            <el-col :span="16">
              <el-row :gutter="10"
                      type="flex"
                      justify="end">
                <el-col :span="4">
                  <!--                  <div-->
                  <!--                    class="grid-content"-->
                  <!--                    style="background-color: #23c6c8"-->
                  <!--                    v-if="showModel.prdtMessage == ''"-->
                  <!--                  >-->
                  <!--                    <div>{{ showModel.prdtCount }}</div>-->
                  <!--                    <div>产品</div>-->
                  <!--                  </div>-->
                  <el-tooltip placement="left">
                    <div slot="content"
                         v-html="showModel.prdtMessage"></div>
                    <div class="grid-content"
                         style="background-color: #23c6c8">
                      <div>{{ showModel.prdtCount }}</div>
                      <div>产品</div>
                    </div>
                  </el-tooltip>
                </el-col>
                <el-col :span="4">
                  <!--                  <div-->
                  <!--                    class="grid-content"-->
                  <!--                    style="background-color: #1c84c6"-->
                  <!--                    v-if="showModel.chnlMessage == ''"-->
                  <!--                  >-->
                  <!--                    <div>{{ showModel.chnlCount }}</div>-->
                  <!--                    <div>通道</div>-->
                  <!--                  </div>-->
                  <el-tooltip placement="left">
                    <div slot="content"
                         v-html="showModel.chnlMessage"></div>
                    <div class="grid-content"
                         style="background-color: #1c84c6">
                      <div>{{ showModel.chnlCount }}</div>
                      <div>通道</div>
                    </div>
                  </el-tooltip>
                </el-col>
                <el-col :span="4">
                  <div class="grid-content"
                       style="background-color: #f8ac59">
                    <div>{{ formModel.ipspeed }}</div>
                    <div>IP流速</div>
                  </div>
                </el-col>
                <!-- <el-col :span="4">
                  <div class="grid-content"
                       style="background-color: #ed5565">
                    <div>{{ formModel.cbspeed }}</div>
                    <div>推送速度</div>
                  </div>
                </el-col>
                <el-col :span="4">
                  <div class="grid-content"
                       style="background-color: #1ab394">
                    <div>{{ formModel.inttp }}</div>
                    <div>接入方式</div>
                  </div>
                </el-col> -->
              </el-row>
            </el-col>
          </el-row>
        </div>
        <el-tabs v-model="activeName"
                 type="border-card"
                 @tab-click="handleTabClick">
          <el-tab-pane label="账号信息"
                       name="first">
            <el-form :model="formModel"
                     :rules="rules"
                     ref="formModel"
                     v-loading="loading"
                     label-width="130px"
                     class="accountInfo-ruleForm">
              <div>
                <span class="collapse">基础信息</span>
                <el-divider></el-divider>
              </div>
              <div>
                <el-row :gutter="20">
                  <!-- <el-col :span="12">
                    <el-form-item label="默认归属机构"
                                  prop="agentid">
                      <el-select v-model="formModel.agentid"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.agentOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col> -->
                  <el-col :span="12">
                    <el-form-item label="归属机构"
                                  prop="agentid">
                      <treeselect :options="datalist"
                                  :normalizer="normalizer"
                                  :disabled="formModel.type == 'readOnly'"
                                  placeholder="请选择归属机构"
                                  noChildrenText="没有数据了"
                                  noOptionsText="没有数据"
                                  noResultsText="没有搜索结果"
                                  v-model="formModel.agentid" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="账号"
                                  prop="custno">
                      <el-input v-model="formModel.custno"
                                placeholder="支持数字和英文，最大长度12"
                                maxlength="12"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="账号名称"
                                  prop="custname">
                      <el-input v-model="formModel.custname"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-row :gutter="10">
                      <el-col :span="19">
                        <el-form-item label="密码"
                                      prop="custscrt">
                          <el-input v-model="formModel.custscrt"
                                    :disabled="formModel.type == 'readOnly'"></el-input>
                        </el-form-item>
                      </el-col>
                      <el-col :span="5">
                        <el-button type="success"
                                   @click="Createpwd"
                                   :disabled="formModel.type == 'readOnly'">随机密码
                        </el-button>
                      </el-col>
                    </el-row>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="账号等级"
                                  prop="custlvl">
                      <el-select v-model="formModel.custlvl"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.custlvlOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="默认产品"
                                  prop="defprdt">
                      <el-select v-model="formModel.defprdt"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.defprdtOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>

                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="平台扩展号">
                      <!-- prop="extrano" -->
                      <el-input v-model="formModel.extrano"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="允许扩展长度"
                                  prop="selfextlen">
                      <el-input v-model="formModel.selfextlen"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="运营商"
                                  prop="teletpShow">
                      <el-select v-model="showModel.teletpShow"
                                 multiple
                                 @change="teletpChange"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.teletpOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="状态"
                                  prop="state">
                      <el-radio-group v-model="formModel.state"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">启用</el-radio>
                        <el-radio label="1">停用</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :xl="{ span: 12 }"
                          :lg="{ span: 24 }">
                    <el-form-item label="号码频率"
                                  prop="phonespdctrl">
                      <el-radio-group v-model="formModel.phonespdctrl"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">系统控制</el-radio>
                        <el-radio label="1">不需要</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="携号转网检测"
                                  prop="isphtrs">
                      <el-radio-group v-model="formModel.isphtrs"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">不检测</el-radio>
                        <el-radio label="1">检测</el-radio>
                        <el-radio label="2">拒绝</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="24">
                    <el-form-item label="备注"
                                  prop="remark">
                      <el-input v-model="formModel.remark"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>
              <div>
                <span class="collapse">模板与敏感词检查</span>
                <el-divider></el-divider>
              </div>
              <div>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="模板检查范围"
                                  prop="chktpl">
                      <el-radio-group v-model="formModel.chktpl"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="1">系统和用户模板</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="不匹配短信模板"
                                  prop="notfittpl">
                      <el-select v-model="formModel.notfittpl"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.notfittplOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>

                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="匹配模板"
                                  prop="fittpl">
                      <el-select v-model="formModel.fittpl"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.fittplOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="敏感词检查"
                                  prop="chkkeyword">
                      <el-select v-model="formModel.chkkeyword"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.chkkeywordOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>
              <div>
                <span class="collapse">签名</span>
                <el-divider></el-divider>
              </div>
              <div>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="签名设置"
                                  prop="signset">
                      <el-select v-model="formModel.signset"
                                 @change="changeSignset"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.signsetOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="签名位置"
                                  prop="signpos">
                      <el-select v-model="formModel.signpos"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.signposOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="24">
                    <el-form-item v-show="!formModel.defsignRequired"
                                  ref="defsign"
                                  label="默认签名"
                                  prop="defsign">
                      <el-input v-model="formModel.defsign"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="是否固签"
                                  prop="signall">
                      <el-radio-group v-model="formModel.signall"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">是，仅下列签名有效</el-radio>
                        <el-radio label="1">否，允许任意签名</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20"
                        v-show="formModel.signall === '0'">
                  <el-col :span="24">
                    <el-form-item label="签名列表(不填默认所有)"
                                  prop="signstrlist">
                      <el-input :disabled="formModel.type == 'readOnly'"
                                type="textarea"
                                :rows="3"
                                v-model="formModel.signstrlist"
                                placeholder="多个签名用“,”隔开,“*”为不限制,最多支持1023个字符"
                                v-on:blur="blurSignstrlist">
                      </el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>

              <!-- <div>
                <span class="collapse">扣额方式</span>
                <el-divider></el-divider>
              </div>
              <div>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-row>
                      <el-col :span="16">
                        <el-form-item label="计费方式"
                                      prop="feestyle"
                                      @change="changeFeestyle">
                          <el-radio-group v-model="formModel.feestyle"
                                          :disabled="formModel.type == 'readOnly'">
                            <el-radio label="1">预付费</el-radio>
                            <el-radio label="2">后付费</el-radio>
                          </el-radio-group>
                        </el-form-item>
                      </el-col>
                      <el-col :span="8">
                        <el-form-item label=""
                                      prop="undelivrd"
                                      label-width="0px">
                          <el-checkbox :disabled="formModel.type == 'readOnly'"
                                       v-model="formModel.undelivrd"
                                       true-label="2"
                                       false-label="1"
                                       v-show="formModel.feestyle === '1'">
                            按成功计费
                          </el-checkbox>
                        </el-form-item>
                      </el-col>
                    </el-row>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="上游提交错误"
                                  prop="reterr">
                      <el-radio-group v-model="formModel.reterr"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="1">计费</el-radio>
                        <el-radio label="2">计费返还</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="返还设置"
                                  prop="revtp">
                      <el-radio-group v-model="formModel.revtp"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">即时</el-radio>
                        <el-radio label="2">72小时后</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="非送达状态"
                                  prop="undelivrd">
                      <el-radio-group v-model="formModel.undelivrd"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="1">计费</el-radio>
                        <el-radio label="2">计费返还</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="12"
                          style="float: right">
                    <el-form-item label="72小时无状态"
                                  prop="unrecrpt">
                      <el-radio-group v-model="formModel.unrecrpt"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="1">计费</el-radio>
                        <el-radio label="2">计费返还</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div> -->

              <div>
                <span class="collapse">通道与路由</span>
                <el-divider></el-divider>
              </div>
              <div>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="路由方式"
                                  prop="routetp">
                      <el-radio-group v-model="formModel.routetp"
                                      @change.native.prevent="routetpChange"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">默认通道组</el-radio>
                        <el-radio label="1">默认通道</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="用户扩展号处理"
                                  prop="docustext">
                      <el-select v-model="formModel.docustext"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.docustextOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="默认通道组"
                                  prop="defchnlgrp"
                                  ref="defchnlgrp"
                                  v-if="formModel.routetp === '0'">
                      <el-select v-model="formModel.defchnlgrp"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.chnlgrpList"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>

                    <el-form-item label="默认通道"
                                  prop="defchnlgrp"
                                  ref="defchnlgrp"
                                  v-else>
                      <el-select v-model="formModel.defchnlgrp"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.chnlList"
                                   :key="item.value"
                                   :label="item.value +'-'+ item.servno"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="禁用系统默认路由"
                                  prop="disdefroute">
                      <el-select v-model="formModel.disdefroute"
                                 placeholder="请选择"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.disdefrouteOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>

              <div>
                <span class="collapse">其他配置</span>
                <el-divider></el-divider>
              </div>
              <div>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="IP流速(0不限制)"
                                  prop="ipspeed">
                      <el-input v-model="formModel.ipspeed"
                                :maxlength="7"
                                placeholder="0不限制"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="IP列表(不填默认所有)"
                                  prop="iplist">
                      <el-input type="textarea"
                                :autosize="{ minRows: 4, maxRows: 20 }"
                                v-model="formModel.iplist"
                                @blur="iplistBlur"
                                :disabled="formModel.type == 'readOnly'"
                                :placeholder="'* 代表所有\n一行一个IP'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="产品"
                       name="second"
                       v-if="formModel.type != 'add'">
            <vxe-toolbar :custom="{ immediate: true }"
                         export
                         ref="productToolbar"
                         size="medium"
                         :refresh="{ query: getProductTableData }">
            </vxe-toolbar>
            <vxe-table highlight-hover-row
                       size="mini"
                       border
                       row-id="prdtid"
                       show-overflow
                       stripe
                       round
                       auto-resize
                       ref="productTable"
                       :export-config="{}"
                       empty-text="暂无数据"
                       :data="productTableData"
                       @cell-dblclick="purchasePrdt"
                       v-loading="loading">
              <vxe-table-column v-for="(column, index) in porductTableColumnList"
                                :key="index"
                                v-bind="column">
                <template v-slot="{ row }"
                          v-if="column.field == 'crlmt'">
                  <span style="text-align: right; display: block">
                    {{
                      row.crlmt
                        .toString()
                        .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
                    }}
                  </span>
                </template>

                <template v-slot="{ row }"
                          v-else-if="column.field == 'validcnt'">
                  <span style="text-align: right; display: block">
                    {{
                      row.validcnt
                        .toString()
                        .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
                    }}
                  </span>
                </template>

                <template v-slot="{ row }"
                          v-else-if="column.field == 'usedcnt'">
                  <span style="text-align: right; display: block">
                    {{
                      row.usedcnt
                        .toString()
                        .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
                    }}
                  </span>
                </template>

                <template v-slot="{ row }"
                          v-else-if="column.field == 'state'">
                  <span v-if="row.state == '0'"
                        style="color:#13ce66;">启用</span>
                  <span v-else-if="row.state == '1'"
                        style="color:#f56c6c;">停用</span>
                  <span v-else
                        style="color: #f56c6c">异常</span>
                </template>
              </vxe-table-column>
            </vxe-table>
            <vxe-pager align="left"
                       size="mini"
                       v-show="tablePage.totalResult > 0"
                       :current-page="tablePage.currentPage"
                       :page-size="tablePage.pageSize"
                       :total="tablePage.totalResult"
                       :layouts="['Sizes', 'Total']"
                       @page-change="productHandlePageChange"
                       style="float: left">
            </vxe-pager>
            <vxe-pager align="right"
                       size="mini"
                       v-show="tablePage.totalResult > 0"
                       :current-page="tablePage.currentPage"
                       :page-size="tablePage.pageSize"
                       :total="tablePage.totalResult"
                       :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                       @page-change="productHandlePageChange">
            </vxe-pager>
          </el-tab-pane>
          <el-tab-pane label="交易流水"
                       name="third"
                       v-if="formModel.type != 'add'">
            <vxe-toolbar :custom="{ immediate: true }"
                         export
                         size="medium"
                         ref="xToolbar">
              <template v-slot:buttons>
                <span class="demonstration">交易日期：</span>
                <el-date-picker v-model="daterange"
                                type="daterange"
                                size="mini"
                                :clearable="false"
                                range-separator="至"
                                start-placeholder="开始日期"
                                end-placeholder="结束日期"
                                :picker-options="showModel.pickerOptions"
                                style="width: 40%; margin-right: 10px">
                </el-date-picker>

                <el-button type="primary"
                           icon="fa fa-search"
                           size="mini"
                           @click="getTradeTableData">
                  搜索
                </el-button>
                <el-button type="primary"
                           icon="fa fa-edit"
                           size="mini"
                           @click="getdetail">
                  详情
                </el-button>
              </template>
            </vxe-toolbar>
            <vxe-table highlight-hover-row
                       size="mini"
                       border
                       row-id="id"
                       show-overflow
                       stripe
                       round
                       auto-resize
                       ref="tradeTable"
                       :export-config="{}"
                       empty-text="暂无数据"
                       :data="tradeTableData"
                       @cell-dblclick="showTrade"
                       @checkbox-change="selectChangeEvent"
                       @checkbox-all="selectChangeEvent"
                       v-loading="loading">
              <vxe-table-column v-for="(column, index) in tradeTableColumnList"
                                :key="index"
                                v-bind="column">
                <template v-slot="{ row }"
                          v-if="column.field == 'mti'">
                  <span v-if="row.mti === 'BUY'"
                        style="color: #67c23a">购买</span>
                  <span v-if="row.mti === 'ADJ'"
                        style="color: #6666ff">额度调整</span>
                  <span v-if="row.mti === 'RVS'"
                        style="color: #f56c6c">购买反冲</span>
                  <span v-else></span>
                </template>

                <template v-slot="{ row }"
                          v-else-if="column.field == 'smscnt'">
                  <span style="display: block; text-align: right">
                    {{
                      row.smscnt
                        .toString()
                        .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
                    }}
                  </span>
                </template>

                <template v-slot="{ row }"
                          v-else-if="column.field == 'trxamt'">
                  <span style="display: block; text-align: right">
                    {{
                      row.trxamt
                        .toString()
                        .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
                    }}
                  </span>
                </template>

                <template v-slot="{ row }"
                          v-else-if="column.field == 'state'">
                  <span v-if="row.state === '0'"
                        style="color: #f56c6c">未处理</span>
                  <span v-else-if="row.state === '1'"
                        style="color: #67c23a">已处理</span>
                  <span v-else-if="row.state === '2'"
                        style="color: #909399">已撤销</span>
                  <span v-else>已冲正</span>
                </template>
              </vxe-table-column>
            </vxe-table>
            <vxe-pager align="left"
                       size="mini"
                       v-show="tablePage.totalResult > 0"
                       :current-page="tablePage.currentPage"
                       :page-size="tablePage.pageSize"
                       :total="tablePage.totalResult"
                       :layouts="['Sizes', 'Total']"
                       @page-change="tradeHandlePageChange"
                       style="float: left">
            </vxe-pager>
            <vxe-pager align="right"
                       size="mini"
                       v-show="tablePage.totalResult > 0"
                       :current-page="tablePage.currentPage"
                       :page-size="tablePage.pageSize"
                       :total="tablePage.totalResult"
                       :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                       @page-change="tradeHandlePageChange">
            </vxe-pager>
          </el-tab-pane>
          <el-tab-pane label="日统计"
                       name="fourth"
                       v-if="formModel.type != 'add'">
            <vxe-grid highlight-hover-row
                      size="mini"
                      border
                      row-key
                      show-overflow
                      stripe
                      round
                      auto-resize
                      ref="xTable"
                      :export-config="{}"
                      empty-text="暂无数据"
                      :data="dailyData"
                      :columns="dailyTableColumnList"
                      :toolbar-config="dailyTableToolbar"
                      v-loading="loading">
              <template v-slot:toolbar_buttons>
                <span class="demonstration">交易日期：</span>
                <el-date-picker v-model="dailyDaterange"
                                type="daterange"
                                size="mini"
                                :clearable="false"
                                range-separator="至"
                                start-placeholder="开始日期"
                                end-placeholder="结束日期"
                                :picker-options="showModel.pickerOptions"
                                style="width: 40%; margin-right: 10px">
                </el-date-picker>
                <el-button type="primary"
                           size="mini"
                           icon="fa fa-search"
                           @click="dailyTableData">搜索
                </el-button>
              </template>
              <template v-slot:pager>
                <vxe-pager align="left"
                           size="mini"
                           v-show="tablePage.totalResult > 0"
                           :current-page="tablePage.currentPage"
                           :page-size="tablePage.pageSize"
                           :total="tablePage.totalResult"
                           :layouts="['Sizes', 'Total']"
                           @page-change="dailyHandlePageChange"
                           style="float: left">
                </vxe-pager>
                <vxe-pager align="right"
                           size="mini"
                           v-show="tablePage.totalResult > 0"
                           :current-page="tablePage.currentPage"
                           :page-size="tablePage.pageSize"
                           :total="tablePage.totalResult"
                           :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                           @page-change="dailyHandlePageChange">
                </vxe-pager>
              </template>
            </vxe-grid>
          </el-tab-pane>
        </el-tabs>
      </div>
      <template #footer>
        <el-button @click="resetForm('formModel')"
                   v-if="formModel.type == 'add' && activeName == 'first'"
                   :disabled="loading">
          重置
        </el-button>
        <el-button type="primary"
                   @click="submitForm('formModel')"
                   v-if="formModel.type != 'readOnly' && activeName == 'first'"
                   :disabled="loading">
          保存
        </el-button>
        <el-button type="primary"
                   @click="formModel.type = 'update'"
                   v-if="formModel.type == 'readOnly' && activeName == 'first'"
                   :disabled="loading">
          编辑
        </el-button>
        <el-button @click="close">
                  关闭
                </el-button>
      </template>
    </el-dialog>

    <user-product-dialog ref="userProductDetailDialog"
                         :visible.sync="productDialogVisible"
                         :productId="productId"
                         :id="custId"
                         @getData="refreshProductTable" />

    <user-trade-detail-dialog ref="userTradeDetailDialog"
                              :visible.sync="tradeDialogVisible"
                              :id="dialogId" />
  </div>
</template>

<script>
import {
  adjustsmscount,
  chkextrano,
  createpwd,
  getentplist,
  getFtpInfo,
  getinfo,
  getmaxlength,
  getPrdtCount,
  getreportinfo,
  getretryinfo, getsignblacklst,
  getTradeLst,
  getUserInfo,
  getuserlvllist,
  prodGetList,
  saveFtp,
  savereport,
  saveretry,
  stsdailyqueryGetlist,
  userSaveInfo,
  phoneset_getlist,
  getChnlCount,
  intfconfGetlist,
  getnodelist
} from "@/api/SMSaccoung/user";
import { getEntpNo } from "@/api/commonApi"
import { getEntpList } from "@/api/account";
import { getChnlGrpNoLst, getChnlNoLst } from "@/api/commonApi";
import { getLst } from "@/api/basicSetting";
import { deepClone, paging } from "@/utils";
import UserProductDialog from "@/views/SMSaccoung/components/UserProductDialog";
import UserTradeDetailDialog from "@/views/SMSaccoung/components/UserTradeDetailDialog";
import { GetRandomNum, validateValue } from "@/utils/tools";
import store from "@/store";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'

export default {
  name: "user-add-or-update-dialog",
  components: {
    UserProductDialog,
    UserTradeDetailDialog,
    Treeselect
  },
  props: ["visible", "id"],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        let that = this;
        this.showModel = this.$options.data().showModel
        await that.$nextTick();
        that.$refs.formModel.resetFields();
        this.datalist = [{
          id: '',
          label: '',
          children: []
        }]
        await this.getEntpNo();
        await this.Getentplist();       // 获取发送机构
        that.formModel.statdsptch = 3; // 解决状态报告错误报红的问题 add by sys 20230111
        that.formModel.modsptch = 3;
        this.activeName = 'first'
        this.showModel.loading = true
        that.getMaxLength();      // 获取限制长度
        that.Getuserlvllist();    // 获取账号等级
        that.GetPrdtIdLst();      // 获取默认产品
        that.GetChnlNoLst();      // 获取默认通道
        that.GetChnlGrpNoLst();   // 获取通道组列表
        that.getSignBlackList();  // 获取签名黑名单 add by sys 20200922
        that.getLst();            // 获取运营商列表
        await that.IntfconfGetlist();   // 获取接入方式

        if (that.id !== '0') {
          await that.GetUserInfo(that.id);
          that.GetPrdtCount(that.id);
          that.formModel.type = "readOnly";
          that.inttpChange(that.formModel.inttp);
          await that.GetChnlCount(that.id);
        } else {
          that.formModel.type = "add";
          that.Createpwd();
        }
        this.showModel.loading = false
      }
    },
  },
  data () {
    let that = this
    return {
      activeName: "first",
      loading: false,
      formModel: {
        type: "update",
        agentid: null,
        custno: "", // 删除自动生成 edit by czd 2020/5/26
        custname: "",
        custscrt: "",
        custlvl: "1",
        extrano: "",
        selfextlen: "10",
        defprdt: "C000001",
        smstab: "01",
        state: "0",
        feestyle: "2",
        signstrlist: "*",
        iplist: "*",
        ipspeed: "100",
        phonespdctrl: "1",
        phonemspd: "",
        phonehspd: "",
        phonedspd: "",
        frstpass: "0",
        passintvl: "0",
        defchnlgrp: "",
        inttp: "SMGP",
        needstat: "0",
        statdsptch: "3", //statdsptch控制状态报告的显示 add by sys 20200513
        needmo: "0",
        modsptch: "3", // modsptch控制上行短信的显示 add by sys 20200513
        cbrptconf: "",
        cbmoconf: "",
        cbspeed: "0",
        lasttime: "",
        remark: "",
        teletp: "",
        defsign: "*",
        custtp: '0',
        cnclmo: '0',
        custindy: 'I',
        maxcbnum: '0',
        delaycbhours: '0',
        isflashsms: '0',
        nodein: "",
        mdspreno: "*",
        mopreext: "", //上行附加前缀 add by wjy 2020.10.29
        //新加上的字段
        chkkeyword: "01", // 默认改为命中人工审核，未命中放行 mod by hxl 20191015
        notfittpl: "0",
        fittpl: "0",
        docustext: "0",
        disdefroute: "0",
        chktpl: "1",
        routetp: "0",
        signset: "1",
        signpos: "1",
        signall: "1", //只在文档有
        feetype: "1",
        unrecrpt: "1",
        reterr: "1",
        undelivrd: "2", // 预付费计费 1-计费 2-返还 add by sys 20210601 默认打钩 edit by sys 20210618
        definemono: "0",
        isincextrano: "0",
        isbatsnd: "0",
        // maxcbnum:'0',
        // delaycbhours:'0',
        vldbgtime: "00:00",
        vldedtime: "23:59",
        revtp: "0",
        commtp: "" /* 判断http标志 add by hxl 20190423 */,
        cacheoptm: "0" /* 缓存优化 add by hxl 20191105 */,
        limitdprd: "2" /* 限定默认产品 add by hxl 20191105 */,
        optmrate: "0", //新增优化比例 add by hxl 20191108
        isplainbatsnd: "1", // 单独用户队列推送  0 - 否  1 - 是  2 - 批量推送(plain)
        pushinterval: "1", // plain接口批量推送间隔 add by hxl 20191125
        pushnum: "1", // plain接口批量推送条数 add by hxl 20191125
        resndcheck: "1", // 重发检测 add by hxl 20191216
        maxlnk: "4", // 允许链路数 add by czd 20200408
        resndmspd: "", // 重发每分钟频率 add by czd 20200409
        resndhspd: "", // 重发每小时频率 add by czd 20200409
        resnddspd: "", // 重发每一天频率 add by czd 20200409
        isautofill: "0", // 拓展填满20位 add by czd 2020/4/28
        issguser: "0",
        isphtrs: "0", // 携号转网 add by czd 2020/5/8
        delayphtrs: '0', // 携转状态延迟推送 add by sys 20221114
        pushrule: "1", // 长短信 add by sys 20200513
        rpturlcheck: "0", // 状态报告URL检测 add by sys 20200514
        mourlcheck: "0", // 上行短信URL检测 add by sys 20200514
        statback: "0", // 状态回推 add by hbj 20200521
        servnolst: "", // 接入服务号
        ndsrpt: "0", // 特定状态不推送 add by czd 2020/8/21
        defsignRequired: false, //默认签名是否必填 add by sz 2021/8/20
      },
      showModel: {
        loading: false,
        agentShow: "",
        chnlCount: "0",
        rchnlgrpList: [], // 包含通道的通道组列表
        chnlList: [], // 通道列表
        chnlgrpList: [], // 通道组列表
        inttpOptions: [], // 接入方式
        chnlMessage: "", // 通道产品展示

        prdtOptions: [],

        agentOptions: [],
        custlvlOptions: [],
        defprdtOptions: [],
        teletpShow: ["*"],
        teletpOptions: [],  //运营商列表
        docustextOptions: [
          { value: '0', label: '普通自定义扩展，无需处理' },
          { value: '1', label: '包含通道服务号，路由到对应通道' },
          { value: '2', label: '包含通道服务号，路由时忽略服务号' },
        ],
        selectdchnlgrp: "",
        selectdchnl: "",
        chnlOptions: [],
        chnlgrpOptions: [],
        disdefrouteOptions: [
          { value: '0', label: '否，通道组不可用时使用默认路由' },
          { value: '1', label: '是，不使用' },
        ],
        notfittplOptions: [
          { value: '0', label: '强制检查所有敏感词' },
          { value: '1', label: '拒绝' },
          { value: '2', label: '人工审核' },
          { value: '3', label: '只检查系统级敏感词' },
        ],
        fittplOptions: [
          { value: '0', label: '检查系统级敏感词(LVL>=10000)' },
          { value: '1', label: '检查所有敏感词' },
        ],
        chkkeywordOptions: [
          { value: '00', label: '命中敏感词拒绝,未命中放行' },
          { value: '10', label: '命中敏感词拒绝,未命中人工审核' },
          { value: '01', label: '命中人工审核,未命中放行' },
          { value: '11', label: '命中人工审核,未命中人工审核' },
        ],
        signsetOptions: [
          { value: '0', label: '可以不带签名' },
          { value: '1', label: '必须带签名，如未带报错返回' },
          { value: '3', label: '必须带签名，如未带自动加上自定义默认签名' },
          // { value: '5', label: '检查签名，加上不同的自定义默认签名，并替换原签名符号' },
        ],
        signposOptions: [
          { value: '0', label: '任意' },
          { value: '1', label: '签名在前' },
          { value: '2', label: '签名在后' },
          { value: '3', label: '签名在前，如后置自动转前置' },
        ],
        inttpRptParams: [],
        inttpMoParams: [],
        needLoadInttpData: false, //是否需要加载接入方式数据
        needLoadNeedStart: false, //是否需要联动状态报告/上行
        prdtCount: '0',
        showneedstat: "",
        mSelfExtLenMax: 20,
        formLabelWidth: "120px",
        limitdprdOptions: [
          // 限定默认产品 add by hxl 20191105
          { value: "0", label: "否" },
          { value: "1", label: "是" },
          { value: "2", label: "自动转换" },
        ],
        signBlackList: [], // 签名黑名单 add by sys 20200922
        optmrate: "",       //新增优化比例 add by hxl 20191108
        pushnum: "10",      // plain接口批量推送条数 add by hxl 20191125
        resndnum: "0",      // 重发检测-自定义数量 add by hxl 20191216
        ftpFrmtOptions: [
          // ftp配置 远程访问方式 add by sys 20210519
          { value: "ftp", label: "ftp" },
          { value: "sftp", label: "sftp" },
          { value: "scp", label: "scp" },
        ],
        pickerOptions: {
          disabledDate (time) {
            return time.getTime() > Date.now();
          }
        }
      },
      rules: {
        agentid: [
          { required: true, message: "请选择归属账号", trigger: "change" },
        ],
        nodein: [
          { required: true, message: "请选择接入节点", trigger: "change" },
        ],
        defchnlgrp: [
          { required: true, message: "请选择通道或通道组", trigger: "change" },
        ],
        custno: [
          { required: true, message: "请输入账号", trigger: "blur" },
          { min: 0, max: 12, message: "请输入1~12个字符", trigger: "blur" },
        ],
        custname: [
          { required: true, message: "请输入账号名称", trigger: "blur" },
          { min: 0, max: 64, message: "请输入1~64个字符", trigger: "blur" },
        ],
        custscrt: [
          { required: true, message: "请输入密码", trigger: "change" },
          { min: 6, max: 32, message: "请输入6~32个字符", trigger: "change" },
          {
            pattern: /^[A-Za-z0-9=+\/]+$/,
            message: "只能输入base64字符集内的字符",
            trigger: "change",
          }, //可以输入‘=’ edit by czd 2020/5/18
        ],
        extrano: [
          { required: true, message: "请输入平台扩展号", trigger: "blur" },
          {
            pattern: /^\d+$/,
            min: 1,
            max: 8,
            message: "请输入1~8个数字",
            trigger: "blur",
            validator: validateValue,
          },
        ],
        selfextlen: [
          {
            validator: function (rule, value, callback) {
              if (typeof value !== 'number' && value % 1 !== 0) {
                callback(new Error('请输入0到' + that.showModel.mSelfExtLenMax + '之间的整数'));
              }
              if (value > that.showModel.mSelfExtLenMax || value < 0) {
                callback(new Error('请输入0到' + that.showModel.mSelfExtLenMax + '之间的整数'));
              } else {
                callback();
              }
            }, trigger: 'blur'
          },
        ],
        frstpass: [
          { required: true, message: "请输入起审条数", trigger: "blur" },
          { pattern: /^\d+$/, message: "必须由数字组成", trigger: "blur" },
        ],
        passintvl: [
          { required: true, message: "请输入相同内容间隔", trigger: "blur" },
          { pattern: /^\d+$/, message: "必须由数字组成", trigger: "blur" },
        ],
        ipspeed: [
          { pattern: /^\d+$/, message: "请输入整数", trigger: "blur" },
          { min: 1, max: 7, message: "请输入1到7位数字", trigger: "blur" },
        ],
        signstrlist: [
          { min: 0, max: 16384, message: '请输入1~16384个字', trigger: 'blur' }, // 修改为字的长度判断 add by sys 20220729
          {
            validator: this.signstrlistValidator,
            trigger: "blur",
          },
        ],
        iplist: [
          // 长度判断移至validator move by sys 20210517
          // // ip长度2048 add by sys 20200515
          //     {min: 0, max: 2048, message: '请输入1~2048个字符', trigger: 'blur'},
          { validator: this.iplistValidator, trigger: "blur" },
        ],
        defsign: [
          { min: 0, max: 64, message: "请输入1~64个字符", trigger: "blur" },
          { validator: this.defsignValidator, trigger: "blur" },
        ],
        cbspeed: [
          { pattern: /^\d+$/, message: "请输入0及以上的整数", trigger: "blur" },
          { max: 10, message: "请输入1~10位长度的整数", trigger: "blur" },
        ],
        remark: [
          { min: 0, max: 60, message: "请输入1~60个字符", trigger: "blur" },
        ],
        mdspreno: [
          { min: 0, max: 32, message: "请输入1~32个字符", trigger: "blur" },
        ],
        //上行附加前缀 add by wjy 20201029
        mopreext: [
          { min: 0, max: 127, message: "请输入1~127个字符", trigger: "blur" },
        ],
        custlvl: [
          { required: true, message: "请选择用户等级", trigger: "change" },
        ],
        defprdt: [
          { required: true, message: "请选择默认产品", trigger: "change" },
        ],
        inttp: [
          { required: true, message: "请选择接入方式", trigger: "change" },
        ],
        // 状态报告不能选择 不可选的单选框 add by sys 20200514
        needstat: [
          { validator: this.needstatValidator, trigger: "change" }
        ],
        // 上行短信不能选择 不可选的单选框 add by sys 20200514
        needmo: [
          { validator: this.needmoValidator, trigger: "change" }
        ],
        // 接入服务号模块扩展 add by wg 20200717
        servnolst: [
          { min: 0, max: 256, message: "请输入1~256个字符", trigger: "blur" },
          { validator: this.servnolstValidator, trigger: "blur" },
        ],
      },

      allTableData: [],
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      /*--------产品-------*/
      productTableData: [],
      porductTableColumnList: [
        { field: "prdtname", title: "产品", "min-width": 140 },
        { field: "crlmt", title: "待结算条数", "min-width": 90 },
        { field: "validcnt", title: "可用条数", "min-width": 80 },
        { field: "usedcnt", title: "已用条数", "min-width": 80 },
        { field: "state", title: "状态", "min-width": 70, align: 'center' },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          "min-width": 140,
        },
      ],

      productDialogVisible: false,
      productId: "",
      custId: "",
      /*--------交易流水-------*/
      daterange: [new Date().setMonth(new Date().getMonth() - 1), new Date()],
      tradeTableData: [],
      tradeTableColumnList: [
        { type: 'checkbox', width: 35 },
        {
          field: "trxdate",
          title: "交易日期",
          sortable: true,
          "min-width": 90,
        },
        { field: "orderno", title: "流水号", "min-width": 190 },
        { field: "mti", title: "交易类型", "min-width": 70 },
        { field: "prdtid", title: "产品", "min-width": 70 },
        { field: "smscnt", title: "条数", "min-width": 50 },
        { field: "trxamt", title: "交易金额", "min-width": 70 },
        { field: "state", title: "状态", "min-width": 60 },
        { field: "dealreason", title: "备注", "min-width": 70 },
      ],

      tradeDialogVisible: false,
      dialogId: "",
      /*--------日统计--------*/
      dailyDaterange: [
        new Date().setDate(new Date().getDate() - 10),
        new Date(),
      ],
      dailyData: [],
      dailyTableColumnList: [
        { field: "trxdate", title: "日期", minWidth: 80 },
        {
          title: "机构请求",
          align: "center",
          children: [
            { field: "sbmtcnt", title: "请求总数", minWidth: 70 },
            { field: "reqfailcnt", title: "请求拒绝", minWidth: 70 },
            { field: "asyfailcnt", title: "路由失败", minWidth: 70 },
          ],
        },
        {
          title: "计费数",
          align: "center",
          children: [
            { field: "feecnt", title: "提交上游", minWidth: 70 },
            { field: "feecnt", title: "实际计费条数", minWidth: 100 },
            { field: "feerevcnt", title: "计费返还", minWidth: 70 },
            { field: "feesmtfailcnt", title: "提交上游失败", minWidth: 100 },
          ],
        },
        {
          title: "通道提交",
          align: "center",
          children: [
            { field: "sbmtcnt", title: "总数", minWidth: 50 },
            { field: "smtfailcnt", title: "失败", minWidth: 50 },
          ],
        },
        {
          title: "状态报告",
          align: "center",
          children: [
            { field: "rptcnt", title: "总数", minWidth: 50 },
            { field: "succcnt", title: "成功", minWidth: 50 },
            { field: "feesucccnt", title: "成功条数", minWidth: 70 },
            { field: "failcnt", title: "失败", minWidth: 50 },
            { field: "feefailcnt", title: "失败条数", minWidth: 70 },
            { field: "noncnt", title: "未知", minWidth: 50 },
            { field: "feenoncnt", title: "未知条数", minWidth: 70 },
            { field: "tocnt", title: "超时", minWidth: 50 },
            { field: "feetocnt", title: "超时条数", minWidth: 70 },
          ],
        },
      ],
      dailyTableToolbar: {
        slots: {
          buttons: "toolbar_buttons",
        },
        size: 'medium',
        export: true,
        custom: { immediate: true },
      },
      /*-------失败重发-------*/
      retryModel: {
        // 失败重发配置 add by zzw 2020/4/13
        custno: "",
        routetype: "1",
        retrycode: "1",
        chnlno: "",
        intvl: "10",
        rptlst: "",
        state: "1",
        type: "add",
        chnlOptions: "",
        chnlgrpOptions: "",
      },
      retryRules: {
        chnlno: [
          { required: true, message: "请选择重发通道", trigger: "blur" },
        ],
        rptlst: [
          { required: true, message: "请填写需重发状态", trigger: "blur" },
          {
            min: 3,
            max: 1000,
            message: "请输入3~1000个字符",
            trigger: "change",
          },
          //非中文输入就行了 add by sys 20200422
          {
            pattern: /^[^\u4e00-\u9fa5]+$/,
            message: "请输入非中文字符",
            trigger: "change",
          },
          // {pattern: /^[A-Za-z0-9,:_\n]+$/, message: '只能输入数字冒号下划线和字母', trigger: 'change'}
        ],
        intvl: [
          {
            //输入的秒数只能是整数
            validator: function (_rule, value, callback) {
              if (!Number.isInteger(value)) {
                callback(new Error("请输入整数数字值"));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
      },
      /*-------状态报告转换--------*/
      reportModel: {
        type: 'add',
        custno: "",
        intvl: "10",
        rptlst: "",
        avoidlst: "",
        defstat: "",
        state: "1",
        switchtype: "1",
        rowInfos: [
          {
            originReport: "",
            tranReport: "",
          },
        ],
      },
      reportRules: {
        intvl: [
          {
            //输入的秒数只能是整数
            validator: function (_rule, value, callback) {
              if (!Number.isInteger(value)) {
                callback(new Error("请输入整数数字值"));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        avoidlst: [
          { required: true, message: "请输入默认回避列表", trigger: "blur" },
          { min: 4, max: 254, message: "请输入4-254个字符", trigger: "blur" },
          {
            pattern: /^[A-Za-z0-9,:_]+$/,
            message: "只能输入数字冒号下划线和字母",
            trigger: "blur",
          },
        ],
        defstat: [
          { required: true, message: "请输入默认转换状态", trigger: "blur" },
          { min: 4, max: 7, message: "请输入4-7个字符", trigger: "blur" },
          {
            pattern: /^[A-Za-z0-9:_]+$/,
            message: "只能输入数字冒号下划线和字母",
            trigger: "blur",
          },
        ],
      },
      /*-------FTP信息------------*/
      ftpModel: {
        // ftp配置 add by sys 20210519
        frmt: "ftp", // 远程访问方式
        rmtaddr: "", // 远程IP地址
        rmtport: 21, // 远程端口
        rmtacct: "", // 远程账号
        rmtpwd: "", // 远程密码
        rmtdir: "", // 远程目录
        lcldir: "", // 本地存储目录
        state: "0", // 状态
        type: "readOnly", // 新增-add/更新-update
      },
      ftpRules: {
        rmtaddr: [
          { required: true, message: "请输入远程IP地址", trigger: "blur" },
          {
            pattern:
              /^((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3}$/,
            message: "请输入正确的IP地址",
            trigger: "blur",
          },
        ],
        rmtport: [
          {
            validator: function (_rule, value, callback) {
              if (!Number.isInteger(value)) {
                callback(new Error("请输入整数数字值"));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        rmtacct: [
          { required: true, message: "请输入远程账号", trigger: "blur" },
          { min: 0, max: 32, message: "请输入1-32个字符", trigger: "blur" },
        ],
        rmtpwd: [
          { required: true, message: "请输入远程密码", trigger: "blur" },
          { min: 0, max: 32, message: "请输入1-32个字符", trigger: "blur" },
        ],
        rmtdir: [
          { required: true, message: "请输入远程目录", trigger: "blur" },
          { min: 0, max: 128, message: "请输入1-128个字符", trigger: "blur" },
        ],
        lcldir: [
          { required: true, message: "请输入本地存储目录", trigger: "blur" },
          { min: 0, max: 32, message: "请输入1-32个字符", trigger: "blur" },
        ],
      },
      selectData: [], // 单选表格一行数据 add by zhy 20230821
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
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);

      if (this.$route.params.custno) {
        this.$router.go(-1)
      }
    },
    /* tab点击事件 */
    async handleTabClick (tab) {
      switch (tab.name) {
        case "second":
          await this.getProductTableData();
          break;
        case "third":
          await this.getTradeTableData();
          break;
        case "fourth":
          await this.dailyTableData();
          break;
        case "fifth":
          await this.Getretryinfo();
          //获取状态报告转换信息 为了保证两者只有一个启用
          await this.getReportInfo();
          break;
        case "sixth":
          await this.Getretryinfo();
          //获取状态报告转换信息 为了保证两者只有一个启用
          await this.getReportInfo();
          break;
        case "seventh":
          await this.GetFtpInfo();
          break;
        default:
          break;
      }
    },
    // 重置表单
    resetForm (formName) {
      this.$refs[formName].resetFields();
      this.formModel.statdsptch = 3; // 解决状态报告错误报红的问题 add by sys 20230111
      this.formModel.modsptch = 3;
    },
    /* 可用通道展示 */
    async GetChnlCount (id) {
      this.showModel.chnlMessage = "";
      this.showModel.chnlCount = "0";
      const formData = new FormData();
      formData.append("CustNo", id);
      formData.append("TrxCode", "getCValidChnl");
      await getChnlCount(formData).then(res => {
        if (res.rspcode === "00000") {
          if (res.Ds1.length > 0) {
            for (let i = 0; i < res.Ds1.length; i++) {
              this.showModel.chnlMessage =
                this.showModel.chnlMessage + res.Ds1[i].ChnlNo + "<br/>";
            }
            this.showModel.chnlCount = res.Ds1.length;
          } else {
            this.showModel.chnlMessage = this.formModel.defchnlgrp
            this.showModel.chnlCount = 1
          }
        }
      })
    },
    // 提交账号信息表单
    submitForm (formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.formModel.vldbgtime === "") {
            this.$message.error("请输入生效时间");
            return false;
          }

          //获取状态报告推送配置动态参数
          let objrtp = {};
          for (let i = 0; i < this.showModel.inttpRptParams.length; i++) {
            let item = this.showModel.inttpRptParams[i];
            objrtp[item.ParamKey] = item.ParamValue;
          }
          //遇到172.16.12.26，不能保存 add by sys 20200514
          if (
            this.formModel.needstat == "1" &&
            /172\.16\.12\.26/.test(objrtp["IUrl"])
          ) {
            this.$message.error("状态报告推送URL地址错误！");
            return false;
          }

          let cbrptconf = JSON.stringify(objrtp);
          this.formModel.cbrptconf = cbrptconf;

          //获取上行短信推送配置动态参数
          let objmo = {};
          for (let i = 0; i < this.showModel.inttpMoParams.length; i++) {
            let item = this.showModel.inttpMoParams[i];
            objmo[item.ParamKey] = item.ParamValue;
          }
          //遇到172.16.12.26，不能保存 add by sys 20200514
          if (
            this.formModel.needmo == "1" &&
            /172\.16\.12\.26/.test(objmo["IUrl"])
          ) {
            this.$message.error("上行短信推送URL地址错误！");
            return false;
          }

          let cbmoconf = JSON.stringify(objmo);
          this.formModel.cbmoconf = cbmoconf;

          /* 保存前将多选控件的值从数组转化成字符串 */
          this.formModel.teletp = this.showModel.teletpShow.join(",");


          /* 优化百分比 add by hxl 20191108 */
          this.formModel.optmrate = (this.showModel.optmrate / 100).toFixed(4);
          /* 推送条数 add by hxl 20191125 */
          if (this.showModel.pushnum <= 90) {
            this.formModel.pushnum = (this.showModel.pushnum / 10).toFixed(0);
          } else {
            this.formModel.pushnum = this.convert(this.showModel.pushnum / 100);
          }

          /* 重发检测-自定义转换  add by hxl 20191216 */
          // 删除自定义转换 del by czd 20200409
          // if(this.formModel.resndcheck == '2'){
          //     this.formModel.resndcheck = this.convert(this.showModel.resndnum);
          // }

          /* 如果为空默认保存值*/
          this.formModel.defsign =
            this.formModel.defsign == "" ? "*" : this.formModel.defsign;
          this.formModel.cbspeed =
            this.formModel.cbspeed == "" ? "0" : this.formModel.cbspeed;
          this.formModel.signstrlist =
            this.formModel.signstrlist == "" ? "*" : this.formModel.signstrlist;
          /* 检查maxcbnum delaycbhours 不能大于30 */
          // if(this.formModel.maxcbnum*1 > 30)
          // {
          //     this.$message.error("状态回调最多线程数上限为30，请调整！");
          //     return false;
          // }
          // if(this.formModel.delaycbhours*1 > 30)
          // {
          //     this.$message.error("延迟状态回调时间上限为30，请调整！");
          //     return false;
          // }

          // 判断是否选中上游提交错误 node by zhl on 2018/12/19
          if (this.formModel.reterr == 0) {
            this.$message.error("请选择上游提交错误");
            return false;
          }
          // 判断是否选中非送达状态 node by zhl on 2018/12/19
          if (this.formModel.undelivrd == 0) {
            this.$message.error("请选择非送达状态");
            return false;
          }
          // 判断是否选中请选择72小时无状态 node by zhl on 2018/12/19
          if (this.formModel.unrecrpt == 0) {
            this.$message.error("请选择72小时无状态");
            return false;
          }
          // 判断重发检测自定义时是否至少选择了一个 add by czd 2020/4/10
          if (this.formModel.resndcheck == "2") {
            if (
              this.formModel.resnddspd == 0 &&
              this.formModel.resndhspd == 0 &&
              this.formModel.resndmspd == 0
            ) {
              this.$message.error("重发检测自定义不能全为0");
              return false;
            }
          }
          // ip逗号分隔 add by sys 20200515
          if (this.formModel.iplist == "") {
            // 不填默认所有
            this.formModel.iplist = "*";
          } else {
            this.formModel.iplist = this.formModel.iplist.split("\n").join(",");
          }

          // 接入服务号 add by wg 20200717
          this.formModel.servnolst = this.formModel.servnolst
            .split("\n")
            .join(",");

          if (this.formModel.type == "add") {
            this.addInfo();
          } else {
            this.updateInfo();
          }
        } else {
          this.$message.error("验证失败");
          return false;
        }
      });
    },
    /* 状态报告转换提交表单 */
    submitReportForm (formName) {
      let that = this;
      this.$refs[formName].validate((valid) => {
        if (valid) {
          /* 拼rptlst */
          let tempList = [];
          let chkFlag = true;
          let errMsg = "";
          let reg = /^[A-Za-z0-9:_]+$/;
          if (that.reportModel.switchtype == "0") {
            for (let i = 0; i < that.reportModel.rowInfos.length; i++) {
              let value = that.reportModel.rowInfos[i];
              // 状态报告合法性检查 add by zzw 2020/4/18
              if (
                value.originReport.length < 4 ||
                value.originReport.length > 7
              ) {
                chkFlag = false;
                errMsg = "原始状态报告请输入4-7个字符";
                break;
              }
              if (value.tranReport.length < 4 || value.tranReport.length > 7) {
                chkFlag = false;
                errMsg = "转换后状态报告请输入4-7个字符";
                break;
              }
              if (
                !reg.test(value.originReport) ||
                !reg.test(value.tranReport)
              ) {
                chkFlag = false;
                errMsg = "请填写合法的状态报告对";
                break;
              }
              if (value.originReport == value.tranReport) {
                chkFlag = false;
                errMsg = "相同状态报告无需转换";
                break;
              }
              // 不允许存在相同的转换对 add by sys 20200418
              let tempStr = value.originReport + "~" + value.tranReport;
              if (tempList.indexOf(tempStr) != -1) {
                chkFlag = false;
                errMsg = "存在相同的转换对";
                break;
              }
              tempList.push(tempStr);
            }
            if (chkFlag) {
              that.reportModel.rptlst = tempList.join(";") + ";";
            }
          } else if (that.reportModel.switchtype == "1") {
            /* 去除首尾的逗号 */
            that.reportModel.avoidlst = that.reportModel.avoidlst.replace(
              /^,*|,*$/g,
              ""
            );
            // 默认回避列表的合法性检查 add by sys 20200418
            let tempAvoidlst = that.reportModel.avoidlst.split(",");
            for (let i = 0; i < tempAvoidlst.length; i++) {
              if (tempAvoidlst[i] == "") {
                chkFlag = false;
                errMsg = "默认回避列表出现空值";
                break;
              } else if (
                tempAvoidlst[i].length < 4 ||
                tempAvoidlst[i].length > 7
              ) {
                chkFlag = false;
                errMsg = "默认回避列表某项不满足4-7个字符";
                break;
              }
              if (tempAvoidlst.indexOf(tempAvoidlst[i]) != i) {
                chkFlag = false;
                errMsg = "默认回避列表出现重复项";
                break;
              }
            }
          }
          // if (that.reportModel.state == "0" && that.retryModel.state == "0") {
          //   //失败重发 状态报告转换 只能有一个是开的 add by sys 20200424
          //   chkFlag = false;
          //   errMsg = "该账号失败重发已启用，状态报告转换不可启用";
          // }
          if (!chkFlag) {
            that.$message.error(errMsg);
            return false;
          }

          that.Savereport();
        } else {
          this.$message.error("验证错误");
        }
      });
    },
    // FTP 信息提交表单
    submitFtpForm (formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          const formData = new FormData();
          formData.append("custno", this.formModel.custno);
          formData.append("frmt", this.ftpModel.frmt);
          formData.append("rmtaddr", this.ftpModel.rmtaddr);
          formData.append("rmtport", this.ftpModel.rmtport);
          formData.append("rmtacct", this.ftpModel.rmtacct);
          formData.append("rmtpwd", this.ftpModel.rmtpwd);
          formData.append("rmtdir", this.ftpModel.rmtdir);
          formData.append("lcldir", this.ftpModel.lcldir);
          formData.append("state", this.ftpModel.state);
          formData.append("type", this.ftpModel.type);
          saveFtp(formData).then((res) => {
            if (res.rspcode == "00000") {
              this.$message.success("保存成功");
            }
          });
        } else {
          this.$message.error("验证错误");
        }
      });
    },
    /* 新增账号信息 */
    async addInfo () {
      const formData = new FormData();
      for (const key in this.formModel) {
        formData.append(key, this.formModel[key]);
      }
      const res = await userSaveInfo(formData);
      if (res.rspcode === "00000") {
        // 判断在后付费情况下，是否已添加产品 add by hxl 20191209
        if (this.formModel.feestyle == '2') {
          if (this.showModel.prdtCount == '0') {
            await this.savePrdt(this.formModel.custno);
          } else {
            this.$message.success("保存成功");
            this.$emit("update:visible", false);
            this.$emit("get-data");
          }
        } else {
          this.$message.success("保存成功");
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
      }
    },
    /*调整短信额度 add by hxl 20191209*/
    async savePrdt (custno) {
      let randomValue = GetRandomNum(10000000, 99999999);
      let orderNo = new Date().format("YmdHmsv") + randomValue;
      const formData = new FormData()
      formData.append('CustNo', custno)
      formData.append('PrdtId', 'C000001')
      formData.append('SmsCnt', 0)
      formData.append('OrderNo', orderNo)
      formData.append('DealReason', '初始化')
      formData.append('TrxCode', 'incSmsCnt')
      formData.append('DealUser', store.getters.name)
      const res = await adjustsmscount(formData)
      if (res.rspcode === "00000") {
        if (res.HostCode === "000000") {
          this.$message.success('操作成功');
          this.$emit("update:visible", false);
          this.$emit("get-data");
        } else {
          /* 弹出框提示错误 */
          this.$message.error(res.HostCode + '-' + res.HostMsg);
        }
      }
    },
    // 修改账号信息
    async updateInfo () {
      const formData = new FormData();
      for (const key in this.formModel) {
        formData.append(key, this.formModel[key]);
      }
      const res = await userSaveInfo(formData);
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
    // 失败提交保存表单
    async Saveretry () {
      const formData = new FormData();
      formData.append("custno", this.formModel.custno);
      formData.append("routetype", this.retryModel.routetype);
      formData.append("chnlno", this.retryModel.chnlno);
      formData.append("retrycode", this.retryModel.retrycode);
      formData.append("intvl", this.retryModel.intvl);
      formData.append("state", this.retryModel.state);
      formData.append("type", this.retryModel.type);
      formData.append("rptlst", this.retryModel.rptlst.replace(/\n/g, ","));
      const res = await saveretry(formData);
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
      }
    },
    // 状态报告转换保存
    async Savereport () {
      const formData = new FormData();
      formData.append("custno", this.formModel.custno);
      formData.append("cnvrtype", this.reportModel.switchtype);
      formData.append("intvl", this.reportModel.intvl);
      formData.append("rptlst", this.reportModel.rptlst);
      formData.append("avoidlst", this.reportModel.avoidlst);
      formData.append("state", this.reportModel.state);
      formData.append("defstat", this.reportModel.defstat);
      formData.append("type", this.reportModel.type);
      const res = await savereport(formData);
      if (res.rspcode === "00000") {
        this.$message.success("保存成功");
      }
    },
    // 生成随机密码
    Createpwd () {
      this.loading = true
      createpwd().then(res => {
        if (res.rspcode === "00000") {
          this.formModel.custscrt = res.pwd;
        }
      })
      this.loading = false
    },
    // 运营商多选选中事件
    teletpChange () {
      let index;
      index = this.showModel.teletpShow.indexOf("*");
      if (index > -1 && this.showModel.teletpShow.length > 1) {
        this.showModel.teletpShow = ["*"];
      }
    },
    //签名位置选项变化
    changeSignset (value) {
      this.$refs["defsign"].$emit("el.form.blur"); // 签名设置改变后 重新进行默认签名的表单验证 add by sys 20200825
      this.formModel.defsignRequired = value == "6"; //签名设置改变后，如果是强制替换方式则表单出现必填项 add by sz 20210820
    },
    /*签名列表失去焦点事件*/
    blurSignstrlist () {
      let signList = this.formModel.signstrlist;
      let signArr = signList.split(/[,，]/); // 以'，'或','分隔签名字符串，获得签名数组
      // 去除数组中所有等于空的项
      for (let i = 0; i < signArr.length; i++) {
        if (signArr[i] == "" || typeof signArr[i] == "undefined") {
          signArr.splice(i, 1);
          i = i - 1;
        }
      }

      /* 签名列表数组超过3个，就返回3个签名来提示  node by zhl on 2018.8.21 */
      let repeatSign = this.checkUniqueArr(signArr); // 签名数组去重
      if (repeatSign.length > 0 && repeatSign.length < 4) {
        this.$message.error(
          '"' + repeatSign.join(",&emsp;") + '" 签名重复，已去重！'
        );
      } else if (repeatSign.length > 3) {
        repeatSign.splice(3, 1);
        this.$message.error(
          '"' + repeatSign.join(",&emsp;") + '" 等签名重复，已去重！'
        );
      }

      this.formModel.signstrlist = signArr.join(","); // 转移长度判断至rule里面 mov by sys 20220729
    },
    /* 检查重复项并去重重复项,大于三项则返回三项 */
    checkUniqueArr (arr) {
      let result = [],
        hash = {};
      for (let i = 0, elem; (elem = arr[i]) != null; i++) {
        if (!hash[elem]) {
          hash[elem] = true;
        } else {
          if (-1 === result.indexOf(elem) && result.length < 4) {
            result.push(elem);
          }
          arr.splice(i, 1);
          i = i - 1;
        }
      }
      return result;
    },
    // feestyle的change事件 add by sys 20210601
    changeFeestyle (value) {
      // 后付费时 返还设置为计费
      if (value == "2") {
        // 默认打钩 edit by sys 20210618
        this.formModel.unrecrpt = "2";
        this.formModel.reterr = "2";
        this.formModel.undelivrd = "2";
      }
      // 预付费 显示返还勾选框 不用设置
    },
    /* 检查平台扩展号 */
    async checkExtraNo () {
      const formData = new FormData();
      formData.append("custno", this.formModel.custno);
      formData.append("extrano", this.formModel.extrano);
      formData.append("optype", this.formModel.type);
      const res = await chkextrano(formData);
    },
    // 接入服务号 blur事件函数
    servnolstBlur () {
      this.formModel.servnolst = this.formModel.servnolst
        .replace(/ /g, "")
        .replace(/，|,/g, "\n");
      let list = this.formModel.servnolst.split("\n");
      let repeatList = [];

      //去重
      let newlist = [];
      for (let i = 0; i < list.length; i++) {
        if (newlist.indexOf(list[i]) == -1) {
          newlist.push(list[i]);
        } else if (repeatList.indexOf(list[i]) == -1) {
          repeatList.push(list[i]);
        }
      }
      list = newlist;
      this.formModel.servnolst = list
        .filter(function (value, _index, _list) {
          if (value == "*") return true;
          if (value == "") return false; // 空
          return true;
        })
        .join("\n");
      if (repeatList.length != 0) {
        this.$message.error(
          "服务号列表中，" +
          repeatList.join("，") +
          "出现多次重复，已将其自动去重！"
        );
      }
    },
    // 路由方式改变 add by czd 2020/8/24
    routetpChange () {
      this.formModel.defchnlgrp = "";
      this.$nextTick(() => {
        this.$refs['defchnlgrp'].resetField();
      })
    },
    // 获取通道接口配置信息
    async Getinfo (data, callback) {
      let that = this;
      const formData = new FormData();
      formData.append("intfcode", data);
      const res = await getinfo(formData);

      let intf = res.fintf;
      that.formModel.needstat = intf.substr(4, 1);
      if (that.showModel.showneedstat) {
        that.formModel.needstat = that.showModel.showneedstat;
      }
      /* 判断接口是否有登录 有则显示接入节点选择服务信息按钮*/
      that.showModel.intf = intf.substr(0, 1);
      that.formModel.statdsptch = res.statdsptch; //statdsptch控制状态报告的显示 add by sys 20200513
      that.formModel.modsptch = res.modsptch; // modsptch控制上行短信的显示 add by sys 20200513
      callback(); //添加success的回调函数 add by sys 20200409
      /* 获取接入节点列表 */
      await that.Getnodelist();
    },
    // 允许链路数 值的改变
    maxlnkChange (currentValue, oldValue) {
      if (currentValue > oldValue) {
        if (currentValue > 50 && currentValue < 100) {
          this.formModel.maxlnk = 100;
        }
        if (currentValue > 100 && currentValue < 200) {
          this.formModel.maxlnk = 200;
        }
        if (currentValue > 200 && currentValue < 300) {
          this.formModel.maxlnk = 300;
        }
      } else {
        if (currentValue > 200 && currentValue < 300) {
          this.formModel.maxlnk = 200;
        }
        if (currentValue > 100 && currentValue < 200) {
          this.formModel.maxlnk = 100;
        }
        if (currentValue > 50 && currentValue < 100) {
          this.formModel.maxlnk = 50;
        }
      }
    },
    // IP列表(不填默认所有) blur事件函数
    iplistBlur () {
      this.formModel.iplist = this.formModel.iplist
        .replace(/ /g, "")
        .replace(/，|,/g, "\n");
      let list = this.formModel.iplist.split("\n");
      let repeatList = [];

      // 去空 add by sys 20210518
      list = list.filter(function (value) {
        return value != "";
      });

      // 去重
      let newlist = [];
      for (let i = 0; i < list.length; i++) {
        if (newlist.indexOf(list[i]) == -1) {
          newlist.push(list[i]);
        } else if (repeatList.indexOf(list[i]) == -1) {
          repeatList.push(list[i]);
        }
      }
      list = newlist;

      this.formModel.iplist = list.join("\n");
      if (repeatList.length != 0) {
        this.$message.error(
          "IP列表中，" +
          repeatList.join("，") +
          "出现多次重复，已将其自动去重！"
        );
      }
    },
    // 签名列表长度校验
    signstrlistValidator (_rule, value, callback) {
      if (value == '') { // 不填，不做表单验证 add by sys 20220729
        callback();
      }
      let signstrlistArr = value.split(',');
      // 若出现*，则不能有其他签名
      for (let i = 0; i < signstrlistArr.length; i++) {
        if (signstrlistArr[i] == '*' && signstrlistArr.length > 1) {
          callback(new Error('存在*与其他签名'));
        }
      }
      // 单个字符1-20字，中文中括号不可使用 add by sys 20220729
      for (let i in signstrlistArr) {
        let signLength = signstrlistArr[i].length;
        if (signLength < 1 || signLength > 20) {
          callback(new Error('单个签名1~20个字，【' + signstrlistArr[i] + '】签名长度错误'));
        }
        if (/【|】/g.test(signstrlistArr[i])) {
          callback(new Error('签名列表存在非法字符：中文中括号'));
        }
      }
      callback();
    },
    // 敏感词排除校验
    keywsValidator (_rule, value, callback) {
      let keywsList = value.split("\n"); //拆成数组 add by wcy 20210713
      let iskeywsSec = false; //判断是否有敏感词输入

      //检测字符串的长度 add by wcy 20210713
      for (let index in keywsList) {
        let keywsLength = [];
        keywsLength[index] = new Blob(["" + keywsList[index] + ""], {
          type: "text/plain",
        }).size;
        if (keywsLength[index] >= 63) {
          callback(
            new Error(
              "存在过长敏感词：" + keywsList[index].substring(0, 10) + "...\n"
            )
          );
        }
      }
      //存在敏感词
      if (keywsList != "" && keywsList != "*") {
        iskeywsSec = true;
      }

      //结束
      callback();
    },
    // ip格式验证
    iplistValidator (_rule, value, callback) {
      let tempiplist = value.split("\n");
      let isIPSec = false; // 是否有IP段

      // 1、判断是否有不合法的ip或ip段
      let illegalList = []; // 不合法的ip列表
      let illegalReverseList = []; // 不合法的ip段列表 192.168.1.256-192.168.1.1 这样前后反了的
      let illegalNoMatchList = []; // 不合法的ip段列表 192.168.1这部分不一致
      for (let index in tempiplist) {
        // 1.1 *的判断
        if (tempiplist[index] == "*") {
          if (tempiplist.length != 1) {
            // 只能有*或者没有*
            illegalList.push(tempiplist[index]);
          }
          continue;
        }

        // 1.2 空的判断
        if (tempiplist[index] == "") continue;

        // 1.3 ip地址与ip地址段正则的判断
        // 添加 192.168.1.1-192.168.1.256 这样的地址段验证
        if (
          !/^((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3}$/.test(
            tempiplist[index]
          ) &&
          !/^(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})-(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})$/.test(
            tempiplist[index]
          )
        ) {
          illegalList.push(tempiplist[index]);
          continue;
        }

        // 1.4 ip地址段 正则以外的判断
        if (
          /^(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})-(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})$/.test(
            tempiplist[index]
          )
        ) {
          isIPSec = true;
          let tmpList = tempiplist[index].split("-"); // [192.168.1.1, 192.168.1.256]
          let startIp = tmpList[0]; // 192.168.1.1
          let endIp = tmpList[1]; // 192.168.1.256
          let startNum = +startIp.split(".")[3]; // 1
          let endNum = +endIp.split(".")[3]; // 256
          let startHeadIp = startIp
            .split(".")
            .filter(function (_value, index) {
              return index != 3;
            })
            .join("."); // 192.168.1
          let endHeadIp = endIp
            .split(".")
            .filter(function (_value, index) {
              return index != 3;
            })
            .join("."); // 192.168.1
          if (startHeadIp != endHeadIp) {
            // 192.168.1这部分不一致
            illegalNoMatchList.push(tempiplist[index]);
          } else if (startNum > endNum) {
            // 192.168.1.256-192.168.1.1 这样前后反了的
            illegalReverseList.push(tempiplist[index]);
          }
          continue;
        }
      }
      if (illegalList.length != 0) {
        callback(
          new Error("部分IP格式错误，如下：\n" + illegalList.join("， "))
        );
        return;
      }
      if (illegalReverseList.length != 0) {
        callback(
          new Error(
            "部分IP段前后两个IP顺序有误，如下：\n" +
            illegalReverseList.join("， ")
          )
        );
        return;
      }
      if (illegalNoMatchList.length != 0) {
        callback(
          new Error(
            "部分IP段前后两个IP不处于同一段，如下：\n" +
            illegalNoMatchList.join("， ")
          )
        );
        return;
      }

      // 2、判断IP段之间是否有交集
      if (isIPSec) {
        let illegalMixList = [];
        let tmpIpSecList = tempiplist.filter(function (value) {
          return /^(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})-(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})$/.test(
            value
          );
        });
        let splitList = tmpIpSecList.map(function (value) {
          return this.splitIpList([value]);
        });

        // 判断是否有交集函数 返回有交集的两个ip段
        let inArr = function (i, j) {
          let resList = [];
          for (let k in splitList[i]) {
            if ($.inArray(splitList[i][k], splitList[j]) > -1) {
              resList.push(tmpIpSecList[i]);
              resList.push(tmpIpSecList[j]);
              return resList;
            }
          }
          return resList;
        };
        for (let i = 0; i < splitList.length; i++) {
          if (illegalMixList.length != 0) break;
          for (let j = i + 1; j < splitList.length; j++) {
            illegalMixList = inArr(i, j);
            break;
          }
        }

        if (illegalMixList.length != 0) {
          callback(
            new Error("部分IP段存在交集，如下：\n" + illegalMixList.join("， "))
          );
          return;
        }
      }

      // 3、判断长度
      if (value.length > 2047) {
        callback(new Error("请输入1~2047个字符"));
        return;
      }

      // 4、表单验证通过后的处理
      this.afterValidIplist(value, isIPSec);

      // 5、返回成功
      callback();
    },
    // 把含有ip地址段的iplist转换成ip地址列表
    splitIpList (iplist) {
      let outList = [];

      // 1、转换
      for (let i = 0; i < iplist.length; i++) {
        if (iplist[i] == "*") {
          outList.push(iplist[i]);
        } else if (
          // 普通的ip地址
          /^((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3}$/.test(
            iplist[i]
          )
        ) {
          outList.push(iplist[i]);
        } else if (
          // 192.168.1.1-192.168.1.256 这样的地址段
          /^(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})-(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})$/.test(
            iplist[i]
          )
        ) {
          let tmpList = iplist[i].split("-"); // [192.168.1.1, 192.168.1.256]
          let startIp = tmpList[0]; // 192.168.1.1
          let endIp = tmpList[1]; // 192.168.1.256
          let startNum = +startIp.split(".")[3]; // 1
          let endNum = +endIp.split(".")[3]; // 256
          let headIp =
            startIp
              .split(".")
              .filter(function (_value, index) {
                return index != 3;
              })
              .join(".") + "."; // 192.168.1.
          for (let j = startNum; j <= endNum; j++) {
            outList.push(headIp + j);
          }
        }
      }

      outList = outList.filter(function (value) {
        if (value == "*") return true;
        if (value == "") return false; // 空
        return true;
      });

      // 3、返回值
      return outList;
    },
    // iplist表单验证后的处理
    afterValidIplist: function (value, isIPSec) {
      let that = this;
      let iplist = value.split("\n");
      // 1、包含在ip段中的去重
      if (isIPSec) {
        let tmpIpList = iplist.filter(function (value) {
          return /^((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3}$/.test(
            value
          );
        });
        let tmpIpSecList = iplist.filter(function (value) {
          return /^(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})-(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})$/.test(
            value
          );
        });
        let splitList = this.splitIpList(tmpIpSecList);

        // 去重
        let newlist = [];
        let repeatList = [];
        for (let i = 0; i < tmpIpList.length; i++) {
          if (splitList.indexOf(tmpIpList[i]) == -1) {
            newlist.push(tmpIpList[i]);
          } else if (repeatList.indexOf(tmpIpList[i]) == -1) {
            repeatList.push(tmpIpList[i]);
          }
        }
        tmpIpList = newlist;

        if (repeatList.length != 0) {
          this.$message.error(
            "IP列表中，" +
            repeatList.join("，") +
            "包含在ip段中，已将其自动去重！"
          );
        }
      }

      // 2、ip列表排序
      if (value != "*" && value != "") {
        if (isIPSec) {
          iplist = tmpIpSecList.concat(tmpIpList);
          iplist.sort(function (a, b) {
            if (
              /^(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})-(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})$/.test(
                a
              )
            ) {
              a = a.split("-")[0];
            }
            if (
              /^(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})-(((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3})$/.test(
                b
              )
            ) {
              b = b.split("-")[0];
            }
            let ip1 = a
              .split(".")
              .map(function (value) {
                return value.padStart(3, "0");
              })
              .join("");
            let ip2 = b
              .split(".")
              .map(function (value) {
                return value.padStart(3, "0");
              })
              .join("");
            return ip1 - ip2;
          });
        } else {
          iplist.sort(function (a, b) {
            // 重写排序逻辑 edit by sys 20210608
            let ip1 = a
              .split(".")
              .map(function (value) {
                return value.padStart(3, "0");
              })
              .join("");
            let ip2 = b
              .split(".")
              .map(function (value) {
                return value.padStart(3, "0");
              })
              .join("");
            return ip1 - ip2;
          });
        }
      }

      this.formModel.iplist = iplist.join("\n");
    },
    // 默认签名校验
    defsignValidator (_rule, value, callback) {
      // 签名黑名单的情况，签名不能使用
      if (
        this.formModel.signset == "3" &&
        this.showModel.signBlackList &&
        this.showModel.signBlackList.indexOf(value) != -1
      ) {
        callback(new Error("该签名已加入签名黑名单，请使用其他签名"));
      }
      // 不检查签名，加上自定义默认签名的情况，默认签名不能是空不能是*
      if (this.formModel.signset == "5" && (value == "" || value == "*")) {
        callback(new Error("请输入非*的默认签名"));
      }
      //未带签名加上默认签名，已带则替换签名的情况，默认签名不能是*
      if (this.formModel.signset == "6" && (value == "" || value == "*")) {
        callback(new Error("请输入非*的默认签名"));
      }
      if (/【|】/g.test(value)) { //中文中括号不可使用 add by wcy 2022078
        callback(new Error('默认签名存在非法字符：中文中括号'));
      }
      callback();
    },
    // 状态报告校验
    needstatValidator (_rule, value, callback) {
      switch (value) {
        case "0": // 不需要
          callback();
          break;
        case "1": // 主动推送
          if (!(this.formModel.statdsptch == "1" || this.formModel.statdsptch == "3")) {
            callback(new Error("请选择状态报告推送配置"));
          } else {
            callback();
          }
          break;
        case "2": // 机构来查询
          if (!(this.formModel.statdsptch == "2" || this.formModel.statdsptch == "3")) {
            callback(new Error("请选择状态报告推送配置"));
          } else {
            callback();
          }
          break;
        default:
          callback();
          break;
      }
    },
    // 上行短信校验
    needmoValidator (_rule, value, callback) {
      switch (value) {
        case "0": // 不需要
          callback();
          break;
        case "1": // 主动推送
          if (
            !(this.formModel.modsptch == "1" || this.formModel.modsptch == "3")
          ) {
            callback(new Error("请选择上行短信推送配置"));
          } else {
            callback();
          }
          break;
        case "2": // 机构来查询
          if (
            !(this.formModel.modsptch == "2" || this.formModel.modsptch == "3")
          ) {
            callback(new Error("请选择上行短信推送配置"));
          } else {
            callback();
          }
          break;
        default:
          callback();
          break;
      }
    },
    // 接入服务号模块扩展校验
    servnolstValidator (_rule, value, callback) {
      let tempserlist = value.split("\n");
      let illegalList = [];
      let serPatt = /^\d{0,10}$/;
      for (let index in tempserlist) {
        if (tempserlist[index] == "*") continue;
        if (tempserlist[index] == "") continue; // 空
        if (tempserlist[index].length > 10) {
          callback(
            new Error("服务号长度超过10位，错误如下： " + tempserlist[index])
          );
        }
        if (serPatt.exec(tempserlist[index]) == null) {
          illegalList.push(tempserlist[index]);
        }
      }
      if (illegalList.length != 0) {
        callback(
          new Error("部分服务号格式错误，如下： " + illegalList.join("， "))
        );
      }
      callback();
    },
    // 从数字典获取长度
    async getMaxLength () {
      const formData = new FormData
      formData.append('prmtp', 'SYS')
      formData.append('prmcode', 'MSelfExtLen')
      const res = await getmaxlength(formData)
      if (res.rspcode == "00000") {
        this.showModel.mSelfExtLenMax = parseInt(res.data[0].prmval);
      }
    },
    // 获取发送机构
    async Getentplist () {
      await getEntpList().then(res => {
        if (this.id == '0') {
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
        } else {
          const matchingItems = []
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            if (this.datalist[0].entpid == item.pentpno || !item.pentpno && this.datalist[0].entpid !== item.entpid) {
              item.children = []
              item.id = item.entpid
              item.label = status + item.entpid + '-' + item.entpname
              this.datalist[0].children.push(item)
            } else {
              matchingItems.push(item)
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
              const el = this.datalist[0].children[ex]
              if (el.entpid == item.pentpno) {
                item.children = []
                item.id = item.entpid
                item.label = status + item.entpid + '-' + item.entpname
                el.children.push(item)
              }
            }
          }
        }
      })
      this.showModel.agentOptions = [];
      const res = await getentplist();
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        this.showModel.agentOptions.push({
          value: data[i].entpid,
          label: data[i].entpid + "-" + data[i].entpname,
        });
      }
    },
    //获取子组件列表
    async getEntpNo () {
      this.showModel.loading = true;
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
        this.showModel.loading = false;
      })
    },
    // 获取账号等级
    async Getuserlvllist () {
      this.showModel.custlvlOptions = [];
      const formData = new FormData();
      formData.append("prmtp", "CUSTLVL");
      const res = await getuserlvllist(formData);
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        this.showModel.custlvlOptions.push({
          value: data[i].prmcode,
          label: data[i].prmnm,
        });
      }
    },
    // 获取默认产品
    async GetPrdtIdLst () {
      this.showModel.defprdtOptions = [];
      const res = await prodGetList();
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        if (data[i].state === "0") {
          this.showModel.prdtOptions.push({
            value: data[i].prdtid,
            label: data[i].prdtid + "-" + data[i].prdtname,
          });
        }
        this.showModel.defprdtOptions.push({
          value: data[i].prdtid,
          label: data[i].prdtid + "-" + data[i].prdtname,
        });
      }
    },
    // 获取通道组列表
    async GetChnlGrpNoLst () {
      this.showModel.chnlgrpList = [];
      const res = await getChnlGrpNoLst();
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        if (data[i].state === "0") {
          this.showModel.chnlgrpList.push({
            value: data[i].chnlgrpno,
            label: data[i].chnlgrpno + "-" + data[i].chnlgrpname,
          });
          this.showModel.chnlgrpOptions.push({
            value: data[i].chnlgrpno,
            label: data[i].chnlgrpno + "-" + data[i].chnlgrpname,
          });
        } else {
          this.showModel.chnlgrpList.push({
            value: data[i].chnlgrpno,
            label: data[i].chnlgrpno + "-" + data[i].chnlgrpname + "(已停用)",
          });
          this.showModel.chnlgrpOptions.push({
            value: data[i].chnlgrpno,
            label: data[i].chnlgrpno + "-" + data[i].chnlgrpname + "(已停用)",
          });
        }
      }
    },
    async getLst () {
      var phonesetvalue = [];
      var phonesetlabel = [];
      this.showModel.teletpOptions = [];
      const res = await getLst();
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
          phonesetvalue[i] = "*";
          phonesetlabel[i] = '全网';
        }
        if (data[i].state === "0") {
          this.showModel.teletpOptions.push({ value: phonesetvalue[i], label: phonesetlabel[i] });
        } else {
          this.showModel.teletpOptions.push({ value: phonesetvalue[i], label: phonesetlabel[i] + '(已停用)' });
        }
      }
    },
    // 获取默认通道
    async GetChnlNoLst () {
      this.showModel.chnlList = [];
      const res = await getChnlNoLst();
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        if (data[i].state === "0") {
          this.showModel.chnlList.push({
            value: data[i].chnlno,
            label: data[i].chnlno + "-" + data[i].chnlname,
            servno: data[i].servno

          });
          this.showModel.chnlOptions.push({
            value: data[i].chnlno,
            label: data[i].chnlno + "-" + data[i].chnlname,
            servno: data[i].servno
          });
        } else {
          this.showModel.chnlList.push({
            value: data[i].chnlno,
            label: data[i].chnlno + "-" + data[i].chnlname + "(已停用)",
            servno: data[i].servno
          });
          this.showModel.chnlOptions.push({
            value: data[i].chnlno,
            label: data[i].chnlno + "-" + data[i].chnlname + "(已停用)",
            servno: data[i].servno
          });
        }
      }
    },
    // 获取机构产品展示
    async GetPrdtCount (id) {
      this.loading = true
      this.showModel.prdtMessage = "";
      this.showModel.prdtCount = "0";
      const res = await getPrdtCount({ custno: id });

      if (res.rspcode === "00000") {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.prdtMessage =
            this.showModel.prdtMessage + res.data[i].prdtname + "<br/>";
        }
      }
      this.showModel.prdtCount = res.totalnum;
      this.loading = false
    },
    // 获取签名黑名单列表 add by sys 20200922
    async getSignBlackList () {
      const res = await getsignblacklst()
      if (res.rspcode == "00000") {
        let list = []
        for (let i = 0; i < res.data.length; i++) {
          if (res.data[i].state == '0') {
            list.push(res.data[i].signstr);
          }
        }
        this.showModel.signBlackList = list;
      }
    },
    // 获取单条消息
    async GetUserInfo (id) {
      this.loading = true
      const formData = new FormData();
      formData.append("custno", id);
      const res = await getUserInfo(formData);
      if (res.rspcode == '00000') {
        for (const i in res) {
          for (const j in this.formModel) {
            if (i == j) {
              this.formModel[j] = res[i];
            }
          }
        }
        // 生效时间段 显示
        /* 是否需要加载接入方式数据（只有第一次加载的时候需要） */
        this.showModel.needLoadInttpData = true;
        /* 多选控件设置值 */
        this.showModel.teletpShow = res.teletp.replace(/^,*|,*$/g, "").split(",");

        this.showModel.showneedstat = res.needstat;
        this.showModel.optmrate = (this.formModel.optmrate * 100).toFixed(2); // add by hxl 20191108
        // 推送条数
        let str = "ABCDEFGHIJKLMNOPQRSTLUVWXYZ";
        if (str.indexOf(this.formModel.pushnum) != -1) {
          this.showModel.pushnum = (
            this.convertstr(this.formModel.pushnum) * 100
          ).toFixed(0);
        } else {
          this.showModel.pushnum = (this.formModel.pushnum * 10).toFixed(0);
        }
        // ip逗号分隔 显示为换行
        this.formModel.iplist = this.formModel.iplist.replace(/,/g, "\n");
        /* 归属账号名称显示 */
        for (let i = 0; i < this.showModel.agentOptions.length; i++) {
          if (this.showModel.agentOptions[i].value === this.formModel.agentid) {
            this.showModel.agentShow = this.showModel.agentOptions[i].label;
          }
        }

        //接入服务号换行显示
        let tempservnolst = this.formModel.servnolst.split(",");
        tempservnolst.sort();
        this.formModel.servnolst = tempservnolst.join("\n");
      }
      this.loading = false
    },
    /*转换数字 add by hxl 20191212*/
    convert (num) {
      let saveLet = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "j", "k", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"];
      let singleLet = "";
      let val = 0;

      val = num;
      singleLet = saveLet[val - 1];

      return singleLet;
    },

    /* 接入方式变化 */
    inttpChange (data) {
      let that = this;
      // 清除接入节点的校验 add by czd 2020/5/22
      let fields = that.$refs.formModel.fields;
      for (let i = 0; i < fields.length; i++) {
        if (fields[i].prop === "nodein") {
          fields[i].resetField();
          break;
        }
      }
      //获取接入方式
      let inttpInfo = that.getInttpInfo(data);
      if (!inttpInfo) return;
      if (inttpInfo.userprmtpl) {
        //给状态报告推送配置接口参数赋值
        that.showModel.inttpRptParams = eval("(" + inttpInfo.userprmtpl + ")");
        //给上行短信推送配置接口参数赋值
        that.showModel.inttpMoParams = eval("(" + inttpInfo.userprmtpl + ")");
      }

      //给判断http协议标志赋值 写在getIntfInfo的回调里了 为了防止页面闪烁 edit by sys 20200409
      // this.formModel.commtp = inttpInfo.commtp;
      if (that.showModel.needLoadInttpData) {
        if (that.formModel.cbrptconf) {
          //根据inttp和LogConf中解析出inttpRptParams
          let logConf = eval("(" + that.formModel.cbrptconf + ")");
          // 判断logconf是否为空 add by hxl 20190422
          if (logConf.method) {
            that.showModel.method = logConf.method.split(""); // 请求方式参数解析 node by zhl on2019/1/4
          }
          for (let p in logConf) {
            for (let i = 0; i < that.showModel.inttpRptParams.length; i++) {
              if (that.showModel.inttpRptParams[i].ParamKey === p) {
                that.showModel.inttpRptParams[i].ParamValue = logConf[p];
              }
            }
          }
        }
        if (that.formModel.cbmoconf) {
          //根据inttp和LogConf中解析出inttpMoParams
          let logConf = eval("(" + that.formModel.cbmoconf + ")");

          for (let p in logConf) {
            for (let i = 0; i < that.showModel.inttpMoParams.length; i++) {
              if (that.showModel.inttpMoParams[i].ParamKey === p) {
                that.showModel.inttpMoParams[i].ParamValue = logConf[p];
              }
            }
          }
        }
        that.showModel.needLoadInttpData = false;
      }
      if (that.showModel.needLoadNeedStart) {
        // this.getIntfInfo(data);
        that.formModel.nodein = "";
        that.formModel.maxlnk = "4";
      }
      // 给判断http协议标志赋值 写在getIntfInfo的回调里了 为了防止页面闪烁 edit by sys 20200409
      that.Getinfo(data, function () {
        that.formModel.commtp = inttpInfo.commtp;
      });
      that.showModel.needLoadNeedStart = true;
      if (inttpInfo.intf && inttpInfo.intf.length > 5) {
        that.formModel.needstat = inttpInfo.intf.substr(4, 1);
      }
    },
    // 获取接入方式
    async IntfconfGetlist () {
      this.showModel.inttpOptions = [];
      const formData = new FormData();
      formData.append("allowaccs", "1");
      const res = await intfconfGetlist(formData);
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        this.showModel.inttpOptions.push({
          value: data[i].intfcode,
          label: data[i].intfcode + "-" + data[i].intfname,
          userprmtpl: data[i].userprmtpl, //Json参数
          commtp: data[i].commtp, // 获取http标志 add by hxl 20190423
        });
      }
    },
    /* 获取接口协议参数 */
    getInttpInfo (inttpCode) {
      for (let i = 0; i < this.showModel.inttpOptions.length; i++) {
        if (this.showModel.inttpOptions[i].value === inttpCode) {
          return this.showModel.inttpOptions[i];
        }
      }
    },
    // 接入节点change事件
    // nodeinChange (data) {
    //   // 当接入节点不为空的时候才执行下面操作 edit by czd 2020/5/22
    //   if (this.formModel.nodein != "") {
    //     let nodeInfo = this.getNodeInInfo(data);
    //     let userIntTp = this.formModel.inttp;
    //     let intTp = "";
    //     if (userIntTp.length > 4) {
    //       intTp = userIntTp.substr(0, 4);
    //     } else {
    //       intTp = userIntTp;
    //     }

    //     if (intTp == "CMPP" || intTp == "SMGP") {
    //       for (let i = 0; i < this.showModel.inttpRptParams.length; i++) {
    //         if (this.showModel.inttpRptParams[i].ParamKey === "IUrl") {
    //           this.showModel.inttpRptParams[i].ParamValue = nodeInfo.value;
    //         }
    //       }
    //       for (let i = 0; i < this.showModel.inttpMoParams.length; i++) {
    //         if (this.showModel.inttpMoParams[i].ParamKey === "IUrl") {
    //           this.showModel.inttpMoParams[i].ParamValue = nodeInfo.value;
    //         }
    //       }
    //     }
    //     if (intTp == "SGIP") {
    //       for (let i = 0; i < this.showModel.inttpRptParams.length; i++) {
    //         if (this.showModel.inttpRptParams[i].ParamKey === "IUrl") {
    //           this.showModel.inttpRptParams[i].ParamValue = "";
    //         }
    //       }
    //       for (let i = 0; i < this.showModel.inttpMoParams.length; i++) {
    //         if (this.showModel.inttpMoParams[i].ParamKey === "IUrl") {
    //           this.showModel.inttpMoParams[i].ParamValue = "";
    //         }
    //       }
    //     }
    //   }
    // },
    // 获取接入节点
    async Getnodelist () {
      this.showModel.nodeinOptions = [];
      let protocol = this.formModel.inttp;
      let nodeTp = "";
      if (this.formModel.inttp.length > 4) {
        nodeTp = this.formModel.inttp.substring(0, 4) + "Ser";
      } else {
        nodeTp = this.formModel.inttp + "Ser";
      }

      const formData = new FormData();
      formData.append("NodeTp", nodeTp);
      const res = await getnodelist(formData);
      let data = res.data;
      for (let i = 0; i < data.length; i++) {
        if (data[i].protocol == protocol) {
          this.showModel.nodeinOptions.push({
            value: data[i].nodeid,
            label: data[i].nodeid + "-" + data[i].nodenm,
          });
        }
      }
    },
    /*转换字母*/
    convertstr (str) {
      let saveLet = [
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G",
        "H",
        "I",
        "j",
        "k",
        "L",
        "M",
        "N",
        "O",
        "P",
        "Q",
        "R",
        "S",
        "T",
        "U",
        "V",
        "W",
        "X",
        "Y",
        "Z",
      ];
      let index = 0;
      for (let i = 0; i < saveLet.length; i++) {
        if (str == saveLet[i]) {
          index = i + 1;
        }
      }
      return index;
    },
    /*-----------产品-----------*/
    // 显示调整产品弹框
    purchasePrdt ({ row }) {
      this.productId = row.prdtid;
      this.custId = this.formModel.custno;
      this.productDialogVisible = true;
    },
    // 切换页数事件
    async productHandlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getProductTableData();
    },
    // 刷新产品表格
    refreshProductTable () {
      this.getProductTableData()
    },
    // 获取表格数据
    async getProductTableData () {
      this.loading = true;
      await getPrdtCount({ custno: this.formModel.custno })
        .then(async (res) => {
          this.allTableData = deepClone(res.data);
          this.productTableData = paging(
            this.tablePage.currentPage,
            this.tablePage.pageSize,
            this.allTableData
          ).data; // 前端分页
          this.tablePage.totalResult = parseInt(res.totalnum);
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    /*-----------交易流水---------*/
    // 显示交易流水详细弹框
    showTrade ({ row }) {
      this.tradeDialogVisible = true;
      this.dialogId = row.id;
    },
    // 切换页数事件
    async tradeHandlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getTradeTableData();
    },
    // 获取表格数据
    async getTradeTableData () {
      this.loading = true;
      await getTradeLst({
        custno: this.formModel.custno,
        bgdate: new Date(this.daterange[0]).format("Y-m-d"),
        eddate: new Date(this.daterange[1]).format("Y-m-d"),
      })
        .then(async (res) => {
          this.allTableData = deepClone(res.data);
          this.tradeTableData = paging(
            this.tablePage.currentPage,
            this.tablePage.pageSize,
            this.allTableData
          ).data; // 前端分页
          this.tablePage.totalResult = parseInt(res.totalnum);
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    //点击详情 add by zhy 20230821
    getdetail () {
      if (this.selectData.length !== 1) {
        this.$message.error('请选择表格中的一项内容')
      } else {
        this.tradeDialogVisible = true;
        this.dialogId = this.selectData[0].id;
      }
    },
    // 表格单选事件 add by zhy 20230821
    selectChangeEvent () {
      this.selectData = this.$refs.tradeTable.getCheckboxRecords();
    },
    /*-----------日统计-----------*/
    dailyHandlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.dailyTableData();
    },
    // 获取表格数据
    async dailyTableData () {
      this.loading = true;
      await stsdailyqueryGetlist({
        CustNo: this.formModel.custno,
        TrxCode: "qryStsDaily",
        PageNo: this.tablePage.currentPage,
        PageSize: this.tablePage.pageSize,
        BgDate: new Date(this.dailyDaterange[0]).format("Ymd"),
        EdDate: new Date(this.dailyDaterange[1]).format("Ymd"),
      })
        .then(async (res) => {
          this.dailyData = res.Ds1;
          this.tablePage.totalResult = res.Ds1.length;
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 排序
    tableSort ({ order, property }) {
      const tmpAllData = deepClone(
        this.allTableData.slice().sort((a, b) => {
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
  },
};
</script>

<style scoped>
.grid-content {
  border-radius: 4px;
  padding: 20px 0 15px 0;
  background-color: #a8c5ff;
  text-align: center;
  color: #fff;
}

.collapse {
  background-color: #1ab394;
  border-radius: 4px;
  padding: 5px 10px;
  color: white;
  font-weight: 500;
}

>>> .el-divider--horizontal {
  margin-top: 12px;
}

>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
<style>
@media screen and (min-width: 1201px) {
  .user-add-or-update-dialog {
    width: 50%;
    top: -10%;
  }

  .user-add-or-update-content {
    max-height: 80vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}

@media screen and (max-width: 1921px) {
  .user-add-or-update-dialog {
    width: 60%;
    top: -10%;
  }

  .user-add-or-update-content {
    max-height: 75vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}

@media screen and (max-width: 1600px) {
  .user-add-or-update-dialog {
    width: 70%;
    top: -10%;
  }

  .user-add-or-update-content {
    max-height: 75vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}

@media screen and (max-width: 1300px) {
  .user-add-or-update-dialog {
    width: 80%;
    top: -10%;
  }

  .user-add-or-update-content {
    max-height: 70vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
}

@media screen and (max-width: 1100px) {
  .user-add-or-update-dialog {
    width: 100%;
    top: -15%;
    height: 100vh;
    overflow-y: auto;
  }

  .user-add-or-update-content {
    height: 100%;
  }
}
</style>
