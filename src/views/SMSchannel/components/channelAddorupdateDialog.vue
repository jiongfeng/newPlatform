<template>
  <div>
    <el-dialog :visible="visible"
               top="1vh"
               custom-class="addorupdate"
               :lock-scroll="false"
               :close-on-click-modal="false"
               :append-to-body="true"
               @close="close">
      <div slot="title"
           style="height: 4vh">{{formModel.type == 'add' ? '新增通道信息' : formModel.type == 'update'?'编辑通道信息':'浏览通道信息'}}</div>

      <div slot="default"
           class="dialog-content"
           v-loading="loading">
        <el-tabs type="border-card"
                 v-model="activeName"
                 @tab-click="handleTabClick">
          <el-tab-pane label="基础信息"
                       name="first">
            <el-form :model="formModel"
                     :rules="rules"
                     ref="formModel"
                     label-width="120px"
                     class="demo-ruleForm">
              <div style="margin-bottom: 10px">
                <span class="collapse">基础信息</span>
                <el-divider></el-divider>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="通道编码"
                                  prop="chnlno">
                      <el-input v-model="formModel.chnlno"
                                disabled></el-input>
                    </el-form-item>
                  </el-col>

                  <el-col :span="12">
                    <el-form-item label="通道名称"
                                  prop="chnlname">
                      <el-input v-model="formModel.chnlname"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <!-- <el-col :span="12">
                    <el-form-item label="节点设备" prop="runnode">
                      <el-radio-group v-model="formModel.runnode" v-if="formModel.type == 'add'" :disabled="formModel.type == 'readOnly'">
                        <el-radio label="01">01</el-radio>
                        目前启动节点都是只有一个，除非有特殊的要求
                        <el-radio label="02">02</el-radio>
                      </el-radio-group>
                      <el-radio-group v-model="formModel.runnode" v-else disabled>
                        <el-radio label="01">01</el-radio>
                        目前启动节点都是只有一个，除非有特殊的要求
                        <el-radio label="02">02</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col> -->
                  <el-col :span="12">
                    <el-form-item label="节点设备"
                                  prop="runnode">
                      <el-radio-group v-model="formModel.runnode"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="*">All</el-radio>
                        <el-radio label="01">01</el-radio>
                        <el-radio label="02">02</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="节点ID"
                                  prop="nodeid">
                      <el-input v-model="formModel.nodeid"
                                disabled></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="24">
                    <el-form-item class="col-md-12 col-sm-12 col-xs-12"
                                  label="限定IP"
                                  prop="myip">
                      <el-input placeholder="多个IP用“,”隔开,“*”或不填则为不限定"
                                :disabled="formModel.type == 'readOnly'"
                                v-model="formModel.myip">
                      </el-input>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="运营商"
                                  prop="teletpShow">
                      <el-select v-model="showModel.teletpShow"
                                 multiple
                                 clearable
                                 filterable
                                 placeholder="请选择"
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
                    <el-form-item label="接口类型"
                                  prop="inttp">
                      <el-select v-model="formModel.inttp"
                                 clearable
                                 filterable
                                 placeholder="请选择"
                                 @change="inttpChange"
                                 v-if="formModel.state != '0'"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.inttpOptions"
                                   :key="item.intfcode"
                                   :label="item.intfname"
                                   :value="item.intfcode">
                        </el-option>
                      </el-select>
                      <el-select v-model="formModel.inttp"
                                 clearable
                                 filterable
                                 placeholder="请选择"
                                 @change="inttpChange"
                                 v-else
                                 disabled
                                 style="width: 100%">
                        <el-option v-for="item in showModel.inttpOptions"
                                   :key="item.intfcode"
                                   :label="item.intfname"
                                   :value="item.intfcode">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row v-for="(param,index) in showModel.inttpParams"
                        :key="index">
                  <el-col :span="24"
                          v-if="formModel.inttp !== 'CMPP2'">
                    <el-form-item :label="param.ParamName"
                                  :prop="param.ParamKey"
                                  class="foldLabel">
                      <el-input v-model="param.ParamValue"
                                v-if="formModel.state == '0' && (param.ParamKey == 'IUrl' || param.ParamKey == 'IUser')"
                                disabled></el-input>
                      <el-input v-model="param.ParamValue"
                                v-else
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>

                  <el-col :span="24"
                          v-else>
                    <el-form-item :label="param.ParamName"
                                  :prop="param.ParamKey"
                                  class="foldLabel">
                      <el-input v-model="param.ParamValue"
                                v-if="formModel.state == '0' && (param.ParamKey == 'IUrl' || param.ParamKey == 'IUser')"
                                disabled></el-input>
                      <el-input v-model="param.ParamValue"
                                v-else
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                                  label="接入码"
                                  prop="iserviceno"
                                  required>
                      <el-input v-model="formModel.iserviceno"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>

                  </el-col>
                  <el-col :span="12">
                    <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                                  label="码号"
                                  prop="servno"
                                  required>
                      <el-input v-model="formModel.servno"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="省份"
                                  prop="provinceShow">
                      <el-select v-model="showModel.provinceShow"
                                 multiple
                                 filterable
                                 placeholder="请选择"
                                 @change="provinceChange"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.provinceOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="12">
                    <el-form-item label="号码黑名单列表"
                                  prop="phlstlistShow">
                      <el-select v-model="showModel.phlstlistShow"
                                 multiple
                                 filterable
                                 placeholder="请选择"
                                 @change="phlstChange"
                                 :disabled="formModel.type == 'readOnly'"
                                 style="width: 100%">
                        <el-option v-for="item in showModel.phlstOptions"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>

                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-col :span="12">
                      <el-form-item label="错误码表"
                                    prop="errlist">
                        <el-select v-model="formModel.errlist"
                                   clearable
                                   filterable
                                   placeholder="请选择"
                                   :disabled="formModel.type == 'readOnly'"
                                   style="width:100%;">
                          <el-option v-for="item in showModel.errorCodeList"
                                     :key="item"
                                     :label="item"
                                     :value="item">
                          </el-option>
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="状态"
                                  prop="state">
                      <el-radio-group v-model="formModel.state"
                                      disabled>
                        <el-radio label="0">启用</el-radio>
                        <el-radio label="1">停用</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="12">
                    <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                                  label="携号转网发送"
                                  prop="isphtrs">
                      <el-radio-group v-model="formModel.isphtrs"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">不支持</el-radio>
                        <el-radio label="1">支持</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="链路数"
                                  prop="lnknum">
                      <el-input-number :min="1"
                                       :max="10"
                                       v-model="formModel.lnknum"
                                       v-if="showModel.fshowlnk == '1'"
                                       :disabled="formModel.type == 'readOnly'"></el-input-number>
                      <el-input-number :min="0"
                                       :max="10"
                                       v-model="formModel.lnknum"
                                       v-else
                                       disabled></el-input-number>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <el-form-item label="备注"
                                  prop="remark">
                      <el-input v-model="formModel.remark"
                                :disabled="formModel.type == 'readOnly'"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row v-show="showModel.rptPushUrl || showModel.moPushUrl"
                        :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="状态推送地址"
                                  prop="rptPushUrl"
                                  v-show="showModel.rptPushUrl">
                      <el-input v-model="showModel.rptPushUrl"
                                disabled></el-input>
                    </el-form-item>
                  </el-col>

                  <el-col :span="12">
                    <span style="line-height: 36px;color: #DEA726">请将状态推送地址提交给上游资源做绑定！</span>
                  </el-col>
                </el-row>

                <el-row v-show="showModel.rptPushUrl || showModel.moPushUrl"
                        :gutter="20">
                  <el-col :span="12">
                    <el-form-item class="labelStyle"
                                  label="上行推送地址"
                                  prop="moPushUrl"
                                  v-show="showModel.moPushUrl">
                      <el-input v-model="showModel.moPushUrl"
                                disabled></el-input>
                    </el-form-item>
                  </el-col>

                  <el-col :span="12">
                    <span style="line-height: 36px;color: #DEA726">请将上行推送地址提交给上游资源做绑定！</span>
                  </el-col>
                </el-row>

              </div>

              <div style="margin-bottom: 10px;">
                <span class="collapse">内容属性</span>
                <el-divider></el-divider>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="支持长信息"
                                  prop="islong">
                      <el-radio-group v-model="formModel.islong"
                                      @change="changeIslong"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">不支持</el-radio>
                        <el-radio label="1">支持</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="送出通道接入码"
                                  prop="issendserviceno">
                      <el-radio-group v-model="formModel.issendserviceno"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">否，只送扩展号</el-radio>
                        <el-radio label="1">是</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <!-- <el-col :span="12">
                    <el-form-item label="携号转网号码"
                                  prop="isphtrs">
                      <el-radio-group v-model="formModel.isphtrs"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">原属性</el-radio>
                        <el-radio label="1">转网后</el-radio>
                        <el-radio label="2">兼容</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col> -->
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="送出平台扩展"
                                  prop="issysextrano">
                      <el-radio-group v-model="formModel.issysextrano"
                                      @change.native.prevent="sysextChange"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">否</el-radio>
                        <el-radio label="1">是</el-radio>
                        <el-radio label="2">自定义</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>

                  <el-col :span="12">
                    <el-form-item label="送出自定义扩展"
                                  prop="iscustextrano">
                      <el-radio-group v-model="formModel.iscustextrano"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">否</el-radio>
                        <el-radio label="1">是</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="状态报告"
                                  prop="isstatrpt">
                      <el-radio-group v-model="formModel.isstatrpt"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="1">无</el-radio>
                        <el-radio label="0">有</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="是否去签名"
                                  prop="issndoutsign">
                      <el-radio-group v-model="formModel.issndoutsign"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">否</el-radio>
                        <el-radio label="1">去前置</el-radio>
                        <el-radio label="2">去前置并占位</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="签名映射扩展"
                                  prop="issignext">
                      <el-radio-group v-model="formModel.issignext"
                                      :disabled="formModel.type == 'readOnly'">
                        <el-radio label="0">否</el-radio>
                        <el-radio label="1">是</el-radio>
                        <el-radio label="2">是，非必须</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>

              <div style="margin-bottom: 10px"
                   v-show="showSysextrano">
                <span class="collapse">自定义平台扩展</span>
                <el-divider></el-divider>

                <el-row :gutter="20">
                  <el-col :span="20">
                    <vxe-table :data="formModel.chnlsrvnolst"
                               height="300"
                               highlight-hover-row
                               size="mini"
                               border
                               row-key
                               show-overflow
                               stripe
                               round
                               auto-resize>
                      <vxe-table-column field="custno"
                                        title="短信账号"></vxe-table-column>
                      <vxe-table-column field="extno"
                                        title="平台扩展"></vxe-table-column>
                      <vxe-table-column title="操作"
                                        width="200">
                        <template #default="scope">
                          <el-button type="text"
                                     size="small"
                                     @click="editRow(scope.$rowIndex,scope.row)"
                                     :disabled="formModel.type == 'readOnly'">编辑</el-button>
                          <el-button type="text"
                                     size="small"
                                     @click="deleteRow(scope.$rowIndex,formModel.chnlsrvnolst)"
                                     :disabled="formModel.type == 'readOnly'">删除
                          </el-button>
                        </template>
                      </vxe-table-column>
                    </vxe-table>
                  </el-col>

                  <el-col :span="4">
                    <el-button @click="addSysextrano"
                               :disabled="formModel.type == 'readOnly'">新增</el-button>
                    <div style="margin-top: 10px; color: orange;width: 75%"
                         v-if="showModel.isEditChnlsrv"><i class="el-icon-warning"
                         aria-hidden="true"></i> 表格内容尚未保存，请点击弹框底下的保存按钮
                    </div>
                  </el-col>
                </el-row>
              </div>

              <div style="margin-bottom: 10px">
                <span class="collapse">其他属性</span>
                <el-divider></el-divider>

                <el-row>
                  <el-col :span="12">
                    <el-form-item label="流速限制"
                                  prop="speed">
                      <el-input-number :min="0"
                                       :max="9999"
                                       v-model="formModel.speed"
                                       :disabled="formModel.type == 'readOnly'"></el-input-number>
                    </el-form-item>
                  </el-col>

                  <el-col :span="12">
                    <el-form-item label="通道等级"
                                  prop="chnllvl">
                      <el-input-number :min="0"
                                       :max="99999"
                                       v-model="formModel.chnllvl"
                                       :disabled="formModel.type == 'readOnly'"></el-input-number>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="12">
                    <el-form-item label="批量打包最大号码数量"
                                  prop="bagcap"
                                  class="foldLabel">
                      <el-input-number :min="1"
                                       :max="1"
                                       v-model="formModel.bagcap"
                                       v-if="showModel.fintf=='1'"
                                       :disabled="formModel.type == 'readOnly'"></el-input-number>
                      <el-input-number :min="1"
                                       :max="99999"
                                       v-model="formModel.bagcap"
                                       v-else></el-input-number>
                    </el-form-item>
                  </el-col>

                  <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                                label="检查对应扩展号的退订名单"
                                prop="chkTD">
                    <el-radio-group @change="iscustnoChange"
                                    v-model="formModel.chkTD"
                                    :disabled="formModel.type == 'readOnly'">
                      <el-radio label="0">否</el-radio>
                      <el-radio label="1">是</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                                  label="用户独占"
                                  prop="iscustno">
                      <el-radio-group @change="iscustnoChange"
                                      disabled
                                      v-model="formModel.iscustno">
                        <el-radio label="0">否</el-radio>
                        <el-radio label="1">是</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item class="col-md-6 col-sm-6 col-xs-12"
                                  label="独占用户"
                                  prop="custno"
                                  required
                                  v-if="formModel.iscustno==1">
                      <el-select clearable
                                 filterable
                                 placeholder="请选择"
                                 style="width: 100%"
                                 v-model="formModel.custno">
                        <el-option :key="item.value"
                                   :label="item.label"
                                   :value="item.value"
                                   v-for="item in showModel.customerListOptions">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="计费附加"
                       name="fee"
                       v-if="formModel.type != 'add'">
            <el-form :model="feeModel"
                     :rules="rules"
                     ref="feeModel"
                     label-width="106px"
                     class="demo-ruleForm">

              <el-row>
                <el-col :span="9">
                  <el-form-item label="移动通道成本"
                                prop="ydfeecost">
                    <el-input v-model="feeModel.ydfeecost"
                              :disabled="feeModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="9">
                  <el-form-item label="电信通道成本"
                                prop="dxfeecost">
                    <el-input v-model="feeModel.dxfeecost"
                              :disabled="feeModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="9">
                  <el-form-item label="联通通道成本"
                                prop="ltfeecost">
                    <el-input v-model="feeModel.ltfeecost"
                              :disabled="feeModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>

              <!-- <el-row>
                <el-col :span="12">
                  <el-form-item label="可用额度"
                                prop="validcnt">
                    <el-input v-model="feeModel.validcnt"
                              :disabled="feeModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="计费类型"
                                prop="feetp">
                    <el-radio-group v-model="feeModel.feetp"
                                    :disabled="feeModel.type == 'readOnly'">
                      <el-radio label="0">任意</el-radio>
                      <el-radio label="1">预付费</el-radio>
                      <el-radio label="2">后付费</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
              </el-row> -->

              <!-- <el-row>
                <el-col :span="12">
                  <el-form-item label="计费字数"
                                prop="wordcnt">
                    <el-input-number :min="0"
                                     :max="9999"
                                     v-model="feeModel.wordcnt"
                                     disabled></el-input-number>
                  </el-form-item>
                </el-col>

                <el-col :span="12"
                        v-if="feeModel.balance">
                  <el-form-item label="通道余额"
                                prop="balance">
                    <el-input v-model="feeModel.balance"
                              disabled></el-input>
                  </el-form-item>
                  <el-button @click="refreshChnlBal">查询</el-button>
                </el-col>
              </el-row> -->
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="预警配置"
                       name="qos"
                       v-if="formModel.type != 'add'">
            <el-form :model="qosModel"
                     :rules="rules"
                     ref="qosModel"
                     :inline="true"
                     label-width="160px"
                     class="demo-ruleForm">

              <el-row>
                <el-col :span="12">
                  <el-form-item label="通道编码"
                                prop="chnlno">
                    <el-input v-model="qosModel.chnlno"
                              disabled></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="状态"
                                prop="state">
                    <el-radio-group v-model="qosModel.state"
                                    disabled>
                      <el-radio label="0">启用</el-radio>
                      <el-radio label="1">停用</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="12">
                  <el-form-item label="可用额度"
                                prop="vcntline">
                    <el-input-number :min="0"
                                     :max="99999"
                                     v-model="qosModel.vcntline"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="调度耗时(ms)"
                                prop="cyctake">
                    <el-input-number :min="0"
                                     :max="600"
                                     v-model="qosModel.cyctake"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="12">
                  <el-form-item label="发送耗时(ms)"
                                prop="sigtake">
                    <el-input-number :min="0"
                                     :max="999999"
                                     v-model="qosModel.sigtake"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="超时时间(s)"
                                prop="timeout">
                    <el-input-number :min="0"
                                     :max="600"
                                     v-model="qosModel.timeout"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="12">
                  <el-form-item label="发送未响应数(h)"
                                prop="unk1hline">
                    <el-input-number :min="0"
                                     :max="9999"
                                     v-model="qosModel.unk1hline"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="发送超时数(h)"
                                prop="tmo1hline">
                    <el-input-number :min="0"
                                     :max="9999"
                                     v-model="qosModel.tmo1hline"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="12">
                  <el-form-item label="发送未响应数(d)"
                                prop="unk1dline">
                    <el-input-number :min="0"
                                     :max="9999"
                                     v-model="qosModel.unk1dline"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="发送超时数(d)"
                                prop="tmo1dline">
                    <el-input-number :min="0"
                                     :max="9999"
                                     v-model="qosModel.tmo1dline"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="12">
                  <el-form-item label="发送失败数"
                                prop="sndfailline">
                    <el-input-number :min="0"
                                     :max="9999"
                                     v-model="qosModel.sndfailline"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="发送欠费码"
                                prop="sndfeecd">
                    <el-input v-model="qosModel.sndfeecd"
                              :disabled="qosModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="12">
                  <el-form-item label="待发送列队长度"
                                prop="lstlenline">
                    <el-input-number :min="0"
                                     :max="999999"
                                     v-model="qosModel.lstlenline"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="状态返回间隔(s)"
                                prop="cbintvl">
                    <el-input-number :min="1"
                                     :max="999"
                                     v-model="qosModel.cbintvl"
                                     @change="handleCbintvlChange"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row style="display: none">
                <el-col :span="12">
                  <el-form-item label="状态报告发送初始值"
                                prop="rptbase">
                    <el-input-number :min="0"
                                     :max="9999"
                                     v-model="qosModel.rptbase"
                                     :disabled="qosModel.type == 'readOnly'"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="12">
                  <el-form-item label="状态报告返回率"
                                prop="rptrate">
                    <el-input v-model="qosModel.rptrate"
                              :disabled="qosModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="状态报告DELIVRD率"
                                prop="rptsuccrate">
                    <el-input v-model="qosModel.rptsuccrate"
                              :disabled="qosModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row style="display: none">
                <el-col :span="12">
                  <el-form-item label="状态超时比率"
                                prop="rpttmorate">
                    <el-input v-model="qosModel.rpttmorate"
                              :disabled="qosModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="状态未知率"
                                prop="rptunkrate">
                    <el-input v-model="qosModel.rptunkrate"
                              :disabled="qosModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="12">
                  <el-form-item label="通知手机号码"
                                prop="ntcphone">
                    <el-input v-model="qosModel.ntcphone"
                              placeholder="如未填，采用系统号码"
                              :disabled="qosModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="通知邮箱"
                                prop="ntcmail">
                    <el-input v-model="qosModel.ntcmail"
                              placeholder="如未填，采用系统邮箱"
                              :disabled="qosModel.type == 'readOnly'"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="22"
                        :offset="1">
                  <el-table :data="qosModel.fqos"
                            stripe
                            border
                            :header-cell-style="{ padding: '5px' }"
                            :cell-style="{ padding: '5px' }"
                            style="width: 100%">
                    <el-table-column prop="name"
                                     label="触发预警参数"></el-table-column>
                    <el-table-column fixed="right"
                                     prop="value"
                                     label="提醒方式"
                                     align="center"
                                     min-width="60">
                      <template slot-scope="scope">

                        <el-checkbox-group v-model="scope.row.value">
                          <el-checkbox :label="1"
                                       :disabled="qosModel.type == 'readOnly'">短信</el-checkbox>
                          <el-checkbox :label="2"
                                       :disabled="qosModel.type == 'readOnly'">邮件</el-checkbox>
                          <el-checkbox :label="4"
                                       :disabled="qosModel.type == 'readOnly'">黔农办公</el-checkbox>
                        </el-checkbox-group>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-col>
              </el-row>
            </el-form>
          </el-tab-pane>
          <!-- <el-tab-pane label="发送测试"
                       name="test"
                       v-if="formModel.type != 'add'">
            <el-form :model="testModel"
                     :rules="testRules"
                     ref="testModel"
                     label-width="120px"
                     class="demo-ruleForm">
              <el-row>
                <el-col :span="24">
                  <el-form-item label="短信内容"
                                prop="content">
                    <el-input style="width: 96%;"
                              type="textarea"
                              :rows="5"
                              placeholder="【签名】短信内容"
                              v-model="testModel.content"
                              @keyup.native="checkContent">
                    </el-input>
                    <div style="color:#00ba97">{{spanShowContent}}</div>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row>
                <el-col :span="24">
                  <el-form-item label="手机号码"
                                prop="phone">
                    <el-input style="width: 96%;"
                              v-model="testModel.phone"
                              v-on:blur="blurPhonestrlist"></el-input>
                    <div style="color:#00ba97">{{spanShowCount}}</div>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </el-tab-pane> -->
          <el-tab-pane label="备份通道"
                       name="bak"
                       v-if="formModel.type!=='add'">
            <div class="wrapper wrapper-content animated fadeInRight">
              <el-form :model="rbakModel"
                       :rules="rules"
                       class="demo-ruleForm"
                       label-width="100px"
                       ref="rbakModel">

                <!-- 二批次-样式修改 -->
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="切换选项"
                                  prop="isautochangechnl">
                      <el-select @change="isswitchchnlChange"
                                 clearable
                                 placeholder="请选择"
                                 style="width: 90%;"
                                 v-model="formModel.isswitchchnl">
                        <el-option :key="item.value"
                                   :label="item.label"
                                   :value="item.value"
                                   v-for="item in showModel.autoChangeChnlOptions">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>

                <!--新增滞留切换次数和滞留切换次数上限 add by czd 2020/5/6-->
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="滞留切换次数上限"
                                  prop="weight"
                                  v-if="showModel.isShowUnsndlmt">
                      <el-input-number :max="10"
                                       :min="1"
                                       v-model="formModel.autotranslmt"
                                       style="width: 150px;"></el-input-number>
                      <span style="color: orange;">(1-10)</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="滞留限额"
                                  prop="weight"
                                  v-if="showModel.isShowUnsndlmt">
                      <el-input-number :max="999999"
                                       :min="1"
                                       v-model="formModel.unsndlmt">
                      </el-input-number>
                      <!-- 二批次-添加提示信息 add by czd 2020/4/17 -->
                      <span style="color: orange;">(1-999999)</span>
                    </el-form-item>
                  </el-col>
                </el-row>

                <!-- 二批次-添加滞留限额 -->
                <!--限额参数 改为 滞留限额 edit by czd 2020/5/6-->

                <!--去除滞留切换次数 del by czd 2020/6/12-->
                <!--<el-form-item class="col-md-4 col-sm-4 col-xs-12" label="滞留切换次数" prop="isautochangechnl" v-if="showModel.isShowUnsndlmt">
                                    <el-input style="width: 180px;" v-model="formModel.unsndch"></el-input>
                                </el-form-item>-->
                <el-row v-for="(item,index) in rbakModel.rowInfos"
                        :key="index">
                  <el-col :span="6">
                    <el-form-item label="通道"
                                  required>
                      <el-select clearable
                                 filterable
                                 placeholder="请选择"
                                 v-model="item.chnlno">
                        <el-option :key="item.value"
                                   :label="item.value+'-'+item.servno"
                                   :value="item.value"
                                   v-for="item in showModel.channelListOptions">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item class="col-md-3 col-sm-3 col-xs-12"
                                  label="权重"
                                  prop="weight">
                      <el-input-number :max="100"
                                       :min="1"
                                       v-model="item.weight"></el-input-number>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="状态"
                                  prop="status">
                      <el-radio-group v-model="item.status">
                        <el-radio label="0">启用</el-radio>
                        <el-radio label="1">停用</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-button @click.prevent="removeBakChannel(item)"
                               v-if="rbakModel.length>1">
                      删除
                    </el-button>
                  </el-col>
                </el-row>

                <el-form-item>
                  <el-button @click="submitRbakForm('rbakModel')"
                             type="primary">保存</el-button>
                  <el-button @click="addBakChannel">新增备份通道</el-button>
                  <el-button @click="resetForm('rbakModel')"
                             v-if="rbakModel.type=='add'">重置
                  </el-button>
                </el-form-item>
              </el-form>
              <div class="row"
                   style="padding-left: 70px;">
                <span class="red"
                      style="color:red;">*备份通道不能重复，启用的备份通道权重总和为100且只能为整数（已停用的备份通道不计算在内）</span>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="状态失败重发"
                       name="frsnd"
                       v-if="formModel.type != 'add'">
            <el-form :model="frsndModel"
                     :rules="rules"
                     ref="frsndModel"
                     label-width="100px"
                     class="demo-ruleForm">
              <el-row>
                <el-form-item label="状态"
                              prop="state">
                  <el-radio-group v-model="frsndModel.state"
                                  :disabled="frsndModel.type == 'readOnly'">
                    <el-radio label="0">启用</el-radio>
                    <el-radio label="1">停用</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="重发类型"
                                v-if="frsndModel.state == 0"
                                prop="resndtype">
                    <el-select v-model="frsndModel.resndtype"
                               filterable
                               placeholder="请选择"
                               @change="resetRetryType"
                               :disabled="frsndModel.type == 'readOnly'">
                      <el-option v-for="item in showModel.reSndTypeOptions"
                                 :key="item.value"
                                 :label="item.label"
                                 :value="item.value">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="路由方式"
                                v-if="frsndModel.state == 0 && (frsndModel.resndtype == '1' || frsndModel.resndtype == '3')"
                                prop="routetype">
                    <el-radio-group v-model="frsndModel.routetype"
                                    :disabled="frsndModel.type == 'readOnly'"
                                    @change="resetRetryChnlNo">
                      <el-radio label="0">通道组</el-radio>
                      <el-radio label="1">通道</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row v-show="frsndModel.state=='0'">
                <el-col :span="12">
                  <el-form-item label="延迟间隔"
                                required>
                    <el-input-number :min="1"
                                     :max="999"
                                     @blur="intvlBlur"
                                     v-model="frsndModel.intvl"
                                     :disabled="frsndModel.type == 'readOnly'"></el-input-number>
                    <span style="font-size: 14px;"> 秒</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12"
                        v-if=" frsndModel.resndtype == '1' || frsndModel.resndtype == '3'">
                  <el-form-item label="转发通道"
                                prop="resndtype"
                                ref="resndchnlnos"
                                v-show="frsndModel.routetype == '1'">
                    <el-select v-model="frsndModel.resndchnlno"
                               filterable
                               :disabled="frsndModel.type == 'readOnly'"
                               placeholder="请选择">
                      <el-option v-for="item in showModel.channelListOptions"
                                 :key="item.value"
                                 :label="item.value +'-'+ item.servno"
                                 :value="item.value">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12"
                        v-if="frsndModel.resndtype == '1' || frsndModel.resndtype == '3'">
                  <el-form-item label="转发通道组"
                                prop="resndchnlno"
                                ref="resndchnlnos"
                                v-show="frsndModel.routetype == '0'">
                    <el-select v-model="frsndModel.resndchnlno"
                               filterable
                               :disabled="frsndModel.type == 'readOnly'"
                               placeholder="请选择">
                      <el-option v-for="item in showModel.channelgrpListOptions"
                                 :key="item.value"
                                 :label="item.label"
                                 :value="item.value">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row v-if=" frsndModel.resndtype == '1' || frsndModel.resndtype == '2'"
                      v-show="frsndModel.state == 0">
                <el-form-item label="重发次数"
                              required>
                  <el-input-number :min="1"
                                   :max="9"
                                   @blur="maxresndcntChange"
                                   v-model="frsndModel.maxresndcnt"
                                   :disabled="frsndModel.type == 'readOnly'"></el-input-number>
                </el-form-item>
              </el-row>
              <el-row v-show="frsndModel.state=='0'">
                <el-form-item label="状态报告"
                              prop="rptlst">
                  <el-input type="textarea"
                            :autosize="{minRows: 4, maxRows: 20}"
                            style="width:50%"
                            v-model="frsndModel.rptlst"
                            @blur="rptlstBlur"
                            placeholder="一行一个状态报告&#13;&#10;单个状态报告长度不超过7字符"
                            :disabled="frsndModel.type == 'readOnly'"></el-input>
                  <span>默认为*，表示所有失败状态报告</span>
                </el-form-item>
              </el-row>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>

      <div slot="footer"
           style="height: 4vh">
        <el-button type="primary"
                   @click="formModel.type='update'"
                   v-if="(formModel.type=='readOnly') && activeName === 'first'"
                   :disabled="showModel.loading">编辑</el-button>
        <el-button type="primary"
                   @click="submitForm('formModel')"
                   v-if="(formModel.type!='readOnly') && activeName === 'first'">
          保存
        </el-button>
        <el-button @click="resetForm('formModel')"
                   v-if="(formModel.type=='add') && activeName === 'first'">
          重置
        </el-button>

        <el-button type="primary"
                   @click="feeModel.type='update'"
                   v-if="(feeModel.type=='readOnly') && activeName === 'fee'"
                   :disabled="showModel.loading">编辑</el-button>
        <el-button type="primary"
                   @click="submitFeeForm('feeModel')"
                   v-if="(feeModel.type!='readOnly') && activeName === 'fee'">
          保存
        </el-button>

        <el-button type="primary"
                   @click="frsndModel.type='update'"
                   v-if="(frsndModel.type=='readOnly') && activeName === 'frsnd'"
                   :disabled="showModel.loading">编辑</el-button>
        <el-button type="primary"
                   @click="submitFrsndForm('frsndModel')"
                   v-if="(frsndModel.type!='readOnly') && activeName === 'frsnd'">
          保存
        </el-button>

        <el-button type="primary"
                   @click="qosModel.type='update'"
                   v-if="(qosModel.type=='readOnly') && activeName === 'qos'"
                   :disabled="showModel.loading">编辑</el-button>
        <el-button type="primary"
                   v-if="(qosModel.type!='readOnly') && activeName === 'qos'"
                   @click="submitQosForm('qosModel')">
          保存
        </el-button>

        <el-button type="primary"
                   v-if="activeName === 'test'"
                   @click="chnlTest('rbakModel')">
          提交发送
        </el-button>
        <el-button type="primary"
                   v-if="activeName === 'test'"
                   @click="goToMt"
                   v-show="showRedirect">
          前往下行
        </el-button>
        <el-button @click="close">
          关闭
        </el-button>
      </div>

    </el-dialog>

    <channel-add-extend-dialog ref="channelAddExtendDialog"
                               :visible.sync="addDialogVisible"
                               :dialogTitle="addDialogTitle"
                               :id="dialogId"
                               :chnlsrvnolst="formModel.chnlsrvnolst"
                               :index="index"
                               @successful="successful" />
  </div>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import {
  chnlAddInfo,
  chnlSendTest,
  getChnlInfo, getErrorCoeList,
  getFeeInfo, getInttpList, getLstcodeLst,
  getQosInfo, updateChnlIinfo,
  updateFeeInfo,
  updateQosInfo, getfailresend,
  getfailsave,
  othersave,
  getbakchannel
} from "@/api/SMSchannel/channel"
import { getProvinceLst } from "@/api/commonApi";
import ChannelAddExtendDialog from "@/views/SMSchannel/components/channelAddExtendDialog";
import { getCommonChnlGrpList, getCommonChannelList } from "@/api/user.js"

export default {
  name: "channel-add-or-update-dialog",
  props: ['visible', 'id'],
  components: {
    ChannelAddExtendDialog
  },
  watch: {
    async visible (value, oldValue) {
      let that = this
      if (value) {
        this.$nextTick(() => {
          that.$refs.formModel.resetFields('formModel')
          // that.$refs.rbakModel.resetFields('rbakModel')
          // that.$refs.feeModel.resetFields('feeModel')
          // that.$refs.frsndModel.resetFields('frsndModel')
          // that.$refs.qosModel.resetFields('qosModel')
        })

        this.loading = true
        /* 获取状态码表 */
        await that.GetErrorCoeList()
        /*获取省份列表*/
        await that.GetProvinceLst()
        /* 获取名单列表 */
        await that.GetLstcodeLst()
        /*获取接口协议*/
        await that.GetInttpList()

        // this.dialogVisible = value
        that.activeName = 'first'
        that.formModel.chnlsrvnolst = []

        if (that.id != 0) {
          // 详情
          that.formModel.type = "readOnly";
          that.feeModel.type = "readOnly";
          that.frsndModel.type = "readOnly";
          that.qosModel.type = "readOnly";
          await that.getInfo(this.id)
        } else {
          // 新增
          that.formModel.type = "add";

          that.isneedrouteCheck = false
          that.showSysextrano = false

          that.showModel.inttpParams = []
          that.showModel.rptPushUrl = ''
          that.showModel.moPushUrl = ''
          that.showModel.teletpShow = ['*']
          that.showModel.provinceShow = ['*']
          that.showModel.phlstlistShow = ["*"]
        }
        this.loading = false
      }
    }
    // 'frsndModel.intvl': function (value, oldValue) {
    //   if (!value) {
    //     this.frsndModel.intvl = 1
    //   }
    // }
  },
  data () {
    let that = this
    return {
      // dialogVisible: false,
      activeName: 'first',
      formModel: {
        type: '',
        isneedopmoroute: '0',
        chnlno: '自动生成',
        chnlname: '',
        myip: '*',
        teletp: '',
        inttp: '',
        logconf: '',
        iserviceno: '',
        province: '',
        errlist: '',
        state: '1',
        islong: '1',
        issysextrano: '1',
        iscustextrano: '1',
        issendserviceno: '1',
        isstatrpt: '0',
        issndoutsign: '0',
        iscustno: '0',
        // issignext: '0',
        bagcap: '',
        chnllvl: '0',
        speed: '0',
        phonemspd: '2',
        phonedspd: '5',
        custno: '',
        runnode: '*',
        remark: '',
        blklst: '*',
        nodeid: '',
        lnknum: '',
        isswitchchnl: '0',
        isflashsms: '0',
        sretryexpr: '',//失败重发表达式
        bkcustno: '', // 新增未知重发新账号
        bknchnlno: '', // 新增未知重发新通道
        unkretry: '10', // 新增未知重发间隔
        unkstate: '1',  // 新增未知重发状态
        issignext: '1', // 新增签名映射扩展
        ismatch: '0', // 新增匹配通道末尾和平台扩展首位
        isautofill: '0', //新增拓展填满20位
        isphtrs: '0',    // 携号转网字段
        chnlsrvnolst: [],// 自定义平台扩展
        servno: '',//码号
        chkTD: '0',
        autotranslmt: '',
        unsndlmt: ''
      },
      rbakModel: {
        rowInfos: [
          { chnlno: '', weight: '5', status: "0" }
        ],
        chnlno: '',
        isswitchchnl: '0',
        ischnl: '0'
      },

      isneedrouteCheck: false, //同步上行路由默认不勾选
      showSysextrano: false,

      showModel: {
        teletpShow: ['*'],
        provinceShow: ['*'],
        phlstlistShow: ["*"],
        teletpOptions: [
          { value: '*', label: '全网' },
          { value: '1', label: '移动' },
          { value: '2', label: '联通' },
          { value: '3', label: '电信' },
          { value: '4', label: '虚拟运营商' },
          { value: '5', label: '物联网' }
        ],
        inttpOptions: [],
        inttpParams: [],
        needLoadInttpData: false,        //是否需要加载接口协议数据
        provinceOptions: [],
        phlstOptions: [],
        errorCodeList: [],
        autoChangeChnlOptions: [
          { value: '0', label: '不开启' },
          { value: '1', label: '开启（当通道可用时，短信路由到备份通道；如无可用备份，跳过）' },
          { value: '2', label: '开启（当通道可用时，短信路由到备份通道；如无可用备份，使用原通道）' },
          { value: '5', label: '开启（滞留短信超限，切换备份通道）' },
        ],
        // customerListOptions: [],
        channelListOptions: [],
        fintf: '',
        fshowlnk: '0',
        rptPushUrl: '',
        moPushUrl: '',
        isEditChnlsrv: false, // 是否修改自定义平台扩展
        reSndTypeOptions: [
          { value: '1', label: '原通道先重发再转发' },
          { value: '2', label: '原通道重发' },
          { value: '3', label: '换通道转发' },
        ],
        channelgrpListOptions: [], // 通道组列表 add by zhy 20230711
        isShowUnsndlmt: false,
      },

      /* 计费附加 */
      feeModel: {
        type: 'readOnly',
        chnlno: '',
        validcnt: '0',
        feetp: '0',
        wordcnt: '70',
        balance: '',
        ydfeecost: '',
        ltfeecost: '',
        dxfeecost: '',
      },

      /* 状态失败重发 */
      frsndModel: {
        type: 'readOnly',
        chnlno: '',
        state: '1',
        intvl: '',
        maxresndcnt: '',
        rptlst: '*',
        saveEnable: false,
        changeflag: false,
        inchnllst: '*',
        routetype: '1',
        resndtype: '',   //重发类型
        resndchnlno: ''
      },

      /* 预警设置 */
      qosModel: {
        type: 'readOnly',
        chnlno: '',
        vcntline: '',
        sigtake: '',
        timeout: '',
        tmo1dline: '',
        tmo1hline: '',
        unk1dline: '',
        unk1hline: '',
        sndfeecd: '',
        sndfailline: '',
        lstlenline: '',
        cbintvl: '',
        rptbase: '20',
        rptrate: '',
        cyctake: '',
        rptsuccrate: '',
        rpttmorate: '',
        rptunkrate: '',
        state: '1',
        ntcphone: '',
        ntcmail: '',
        fqos: []
      },

      FQosName: [
        { 'name': '1分钟 平均耗时 >= 超时时间', 'field': 'SigTakeGEQTmo1Sec', value: [] },
        { 'name': '1分钟 发送平均耗时 >= 发送耗时*5', 'field': 'SigTakeGEQ5Times1Sec', value: [] },
        { 'name': '1分钟 发送平均耗时 >= 发送耗时*10', 'field': 'SigTakeGEQ10Times1Sec', value: [] },
        { 'name': '1小时 发送超时数 >= 基线值', 'field': 'SndTmoGEQBase1Hour', value: [] },
        { 'name': '1天 发送超时数 >= 基线值', 'field': 'SndTmoGEQBase1Day', value: [] },
        { 'name': '1小时 发送未响应数 >= 基线值', 'field': 'SndUnkGEQBase1Hour', value: [] },
        { 'name': '1天 发送未响应数 >= 基线值', 'field': 'SndUnkGEQBase1Day', value: [] },
        { 'name': '收到欠费返回码', 'field': 'RcvFeeCd', value: [] },
        { 'name': '10分钟 发送失败数 >= 基线值', 'field': 'FailCdIn30MinGEQBase', value: [] },
        { 'name': '启用状态的通道未登陆', 'field': 'ValidChnlNotLogin', value: [] },
        { 'name': '待发送队列长度 >= 基线值', 'field': 'WaitQueueLengthGEQBase', value: [] },
        { 'name': '待发送队列长度 >= 基线值*10', 'field': 'WaitQueueGEQBase10Times', value: [] },
        { 'name': '5分钟 状态报告返回率 < 基线值', 'field': 'StatRtnRateIn5Min', value: [] },
        { 'name': '5分钟 状态报告返回率 < 基线值*0.5', 'field': 'StatRtnRateIn5MinHalf', value: [] },
        { 'name': '收到异常状态报告', 'field': 'RcvAbmStat', value: [] },
        { 'name': '5分钟 状态报告DELIVRD率 < 基线值', 'field': 'DELIVRDRateIn5Min', value: [] },
        { 'name': '5分钟 状态报告DELIVRD率 < 基线值*0.5', 'field': 'DELIVRDRateIn5MinHalf', value: [] }
      ],

      // 发送测试
      testModel: {     // 通道测试
        content: '',
        phone: '',
        wordcnt: '',
        teletp: '',
        chnlno: '',
        chnlname: '',
      },
      loading: false,

      spanShowContent: '最多可输入500个字符，已输入0个字符 (所有号码总计费条数0)',
      spanShowCount: '共有号码：0个（移动/广电：0，联通：0，电信：0）', // 去除物联网卡 add by zhy 20231109
      showRedirect: false,

      addDialogVisible: false,
      addDialogTitle: '',
      dialogId: '',
      index: 0,

      rules: {
        chnlname: [
          { required: true, message: '请输入通道名称', trigger: 'blur' },
          { min: 0, max: 64, message: '请输入1~64个字符', trigger: 'blur', validator: this.validateValue }
        ],
        runnode: [
          { required: true, message: '请选择节点', trigger: 'change' }
        ],
        inttp: [
          { required: true, message: '请选择接口类型', trigger: 'change' }
        ],
        myip: [
          { min: 0, max: 128, message: '请输入1~128个字符', trigger: 'blur' }
        ],
        servno: [
          { required: true, message: '请输入码号', trigger: 'blur' },
          { min: 0, max: 20, message: '请输入1~20个字符', trigger: 'blur' },
        ],
        remark: [
          { min: 0, max: 20, message: '请输入1~20个字符', trigger: 'blur' },
        ],
        //运营商必填验证
        teletpShow: [
          {
            required: true, message: '请选择运营商', trigger: 'change',
            validator: this.teletpShowValidator
          }
        ],
        iserviceno: [
          { required: true, message: '请输入接入码', trigger: 'blur' },
          { pattern: /^\d+$/, message: '必须由数字组成', trigger: 'blur' },// 新增接入码验证
          { min: 0, max: 20, message: '请输入1~20个字符', trigger: 'blur' }
        ],
        //省份必填验证
        provinceShow: [
          {
            required: true, message: '请选择省份',
            validator: this.provinceShowValidator, trigger: 'change'
          }
        ],
        //号码黑名单列表必填验证
        phlstlistShow: [
          {
            required: true, message: '请选择号码黑名单列表',
            validator: this.phlstlistShowValidator, trigger: 'change'
          }
        ],
        /*计费附加模块验证*/
        chnlno: [
          { required: true, message: '请输入通道编号', trigger: 'blur' }
        ],
        ydfeecost: [
          {required: true, message: '请输入移动通道成本', trigger: 'blur'},
          {pattern: /^\d+(\.\d{0,5})?$/, message: '通道成本最多只能拥有五位小数', trigger: 'blur'}
        ],
        dxfeecost: [
          {required: true, message: '请输入电信通道成本', trigger: 'blur'},
          {pattern: /^\d+(\.\d{0,5})?$/, message: '通道成本最多只能拥有五位小数', trigger: 'blur'}
        ],
        ltfeecost: [
          {required: true, message: '请输入联通通道成本', trigger: 'blur'},
          {pattern: /^\d+(\.\d{0,5})?$/, message: '通道成本最多只能拥有五位小数', trigger: 'blur'}
        ],
        validcnt: [
          { required: true, message: '请输入可用额度', trigger: 'blur' }
        ],
        feetp: [
          { required: true, message: '请选择计费类型', trigger: 'blur' }
        ],
        /*预警配置模块验证*/
        sndfeecd: [
          { max: 8, message: '发送欠费码最大为8位数', trigger: 'blur' },
        ],
        rptrate: [
          { required: true, message: '请输入状态报告返回率', trigger: 'blur' },
          { pattern: /^(?:0|[1-9][0-9]?|100)\.\d{6}$/, message: '请输入正确的状态报告返回率', trigger: 'blur' }
        ],
        rptsuccrate: [
          { required: true, message: '请输入状态报告DELIVRD率', trigger: 'blur' },
          { pattern: /^(?:0|[1-9][0-9]?|100)\.\d{6}$/, message: '请输入正确的状态报告DELIVRD率', trigger: 'blur' }
        ],
        ntcphone: [
          { pattern: /^(1[7358]\d{9},)*(1[7358]\d{9})$/, message: '请输入正确的手机号', trigger: 'blur' }
        ],
        ntcmail: [
          {
            pattern: /^([_a-z0-9-]+(\.[_a-z0-9-]+)*@[a-z0-9-]+(\.[a-z0-9-]+)*(\.[a-z]{2,},))*([_a-z0-9-]+(\.[_a-z0-9-]+)*@[a-z0-9-]+(\.[a-z0-9-]+)*(\.[a-z]{2,}))$/,
            message: '请输入正确的邮箱',
            trigger: 'blur'
          }
        ],
        resndtype: [
          { required: true, message: '请选择转发通道', trigger: 'change' }
        ],
        resndchnlno: [
          { required: true, message: '请选择转发通道组', trigger: 'change' }
        ],
        routetype: [{ required: true, message: '请选择路由方式', trigger: 'blur' }],
        intvls: [
          { required: true, message: '请输入延迟间隔', trigger: 'blur' },
          { type: 'number', message: '请输入数字', trigger: 'blur' },
        ],
      },
      testRules: {
        content: [
          { required: true, message: '请输入测试内容', trigger: 'blur' },
          { min: 0, max: 500, message: '请输入1~500个字符', trigger: 'blur' } //字数限制

        ],
        phone: [
          { required: true, message: '请输入测试号码', trigger: 'blur' },
          { max: 12, message: '仅支持单个号码', trigger: 'blur' },
          { pattern: /^((1[0-9]{10})|(10648[0-9]{8})|(00[0-9]{3,20}))$/, message: '请输入正确的手机号码', trigger: 'blur' } // 添加正则 edit by sys 20200923
        ],
      },
    }
  },
  methods: {
    handleCbintvlChange () {
      this.$refs.qosForm.validateField('cbintvl');
    },
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);

      if (this.$route.params.chnlno) {
        this.$router.go(-1)
      }
    },
    // 标签页切换事件
    async handleTabClick (tab) {
      switch (tab.name) {
        case 'first':
          if (this.id !== '0') {
            await this.getInfo(this.formModel.chnlno)
          }
          break
        case 'fee':
          await this.GetFeeInfo(this.formModel.chnlno)
          break
        case 'frsnd':
          await this.GetfrsndInfo(this.formModel.chnlno)
          await this.getChnlGrpList()
          await this.getChnlList()
          break
        case 'qos':
          await this.GetQosInfo(this.formModel.chnlno)
          break
        case 'bak':
          await this.getChnlList()
          await this.getbakchannel(this.formModel.chnlno);
          if (this.formModel.isswitchchnl == '5') {
            this.showModel.isShowUnsndlmt = true;
          }
        default:
          break
      }
    },
    /*对表单输入字段进行字节长度检查*/
    validateValue: function (rule, value, callback) {
      let length = new Blob(["" + value + ""], { type: "text/plain" }).size;
      if (length < rule.min || length > rule.max) {
        callback(new Error(rule.message));
      }
      callback();
    },
    // 运营商校验
    teletpShowValidator (rule, value, callback) {
      if (this.showModel.teletpShow.length === 0) {
        callback(new Error(rule.message));
      }
      callback();
    },
    // 省份校验
    provinceShowValidator (rule, value, callback) {
      if (this.showModel.provinceShow.length === 0) {
        callback(new Error(rule.message));
      }
      callback();
    },
    // 号码黑名单校验
    phlstlistShowValidator (rule, value, callback) {
      if (this.showModel.phlstlistShow.length === 0) {
        callback(new Error(rule.message));
      }
      callback();
    },
    // 运营商改变事件
    teletpChange (data) {
      let index = data.indexOf('*')         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.teletpShow = ["*"];
      }
    },
    /* 接口协议变化 */
    inttpChange (data) {
      //获取接口协议
      let inttpInfo = this.getInttpInfo(data);
      if (!inttpInfo) return;
      if (data != 'CMPP2' & data != 'CMPP3' & data != 'SMGP' & data != 'SGIP') {
        this.formModel.isflashsms = '0';
      }

      // 接口内容为空时,返回错误信息
      if (!inttpInfo.chnlprmtpl) {
        this.showModel.inttpParams = "";
        this.showModel.rptPushUrl = "";
        this.showModel.moPushUrl = "";
        return;
      }

      //给接口参数赋值
      this.showModel.inttpParams = eval("(" + inttpInfo.chnlprmtpl + ")");

      //给提示信息赋值
      this.showModel.rptPushUrl = inttpInfo.rptPushUrl;
      this.showModel.moPushUrl = inttpInfo.moPushUrl;

      /* 接口是否有登录参数*/
      this.showModel.fintf = inttpInfo.fintf.substr(0, 1);


      /* 链路数修改控制 */
      if (this.showModel.fintf == '1') {
        if (this.formModel.type == 'add') {
          this.formModel.lnknum = '1';  // 需要登录，默认链路数1

          this.showModel.fshowlnk = '1';  // 新增，可以修改链路数
        } else {
          if (this.formModel.state != '0') {
            this.showModel.fshowlnk = '1';  // 修改，且链路状态不为启用，可以修改链路数
          }
        }
      } else {
        this.formModel.lnknum = '0';  // 不需要登录，默认链路数0
        this.showModel.fshowlnk = '0';  // 非登陆几口，不可以修改链路数
      }

      if (this.formModel.logconf && this.showModel.needLoadInttpData) {
        //根据inttp和LogConf中解析出inttpParams
        let logConf = eval("(" + this.formModel.logconf + ")");

        for (let p in logConf) {
          for (let i = 0; i < this.showModel.inttpParams.length; i++) {
            if (this.showModel.inttpParams[i].ParamKey === p) {
              this.showModel.inttpParams[i].ParamValue = logConf[p];
            }
          }
        }
        this.showModel.needLoadInttpData = false;
      }

      //给失败重发表达式赋值
      if (!this.formModel.sretryexpr) {
        this.formModel.sretryexpr = inttpInfo.sretryexpr;
      }

    },
    /* 省份变化 */
    provinceChange (data) {
      let index = data.indexOf('*')         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.provinceShow = ["*"];
      }
    },
    // 号码黑名单改变事件
    phlstChange (data) {
      let index = data.indexOf('*')        //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.phlstlistShow = ["*"];
      }
    },
    /* 支持长短信变换 */
    changeIslong (data) {
      if (data === '0') {
        this.formModel.wordcnt = '67';
      } else {
        this.formModel.wordcnt = '70';
      }
    },
    /*  接入码改动，自动勾选同步上行路由*/
    valueChange () {
      this.isneedrouteCheck = true
      this.formModel.isneedopmoroute = '1';
    },
    /*  同步上行路由勾选改变，自动勾选同步上行路由*/
    isneedrouteChange () {
      if (this.isneedrouteCheck == true) {
        this.formModel.isneedopmoroute = '1';
      } else {
        this.formModel.isneedopmoroute = '0';
      }
    },
    /*  自定义平台扩展显示隐藏*/
    sysextChange (event) {
      this.isneedrouteCheck = true // 平台自定义扩展变动，自动勾选
      this.formModel.isneedopmoroute = '1';// 平台自定义扩展变动，同步上行路由
      if (event.target.value === '2') {
        this.showSysextrano = true;
      } else {
        this.showSysextrano = false;
      }
    },
    /*  编辑自定义平台扩展 */
    editRow (index, row) {
      this.addDialogTitle = '编辑'
      this.addDialogVisible = true
      this.dialogId = row
      this.index = index

    },
    /* 新增自定义平台扩展 */
    addSysextrano () {
      // 如果只有*一条提示不能新增
      if (this.formModel.chnlsrvnolst.length == 1 && this.formModel.chnlsrvnolst[0].extno == '*') {
        this.$message.error("平台扩展已为 * 请先修改");
        return;
      }

      this.dialogId = '0'
      this.index = this.formModel.chnlsrvnolst.length
      this.addDialogVisible = true
    },
    // 自定义扩展保存返回事件
    successful (item) {
      this.formModel.chnlsrvnolst = item
      this.showModel.isEditChnlsrv = true; // 变化了显示自定义平台扩展保存提示
      this.isneedrouteCheck = true; // 平台自定义扩展变动，自动勾选
      this.formModel.isneedopmoroute = '1';// 平台自定义扩展变动，同步上行路由
    },
    /*  删除自定义平台扩展一行 */
    deleteRow (index, rows) {
      let that = this
      // 删除添加提示框
      this.$confirm('确认要删除这条记录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(function () {
        rows.splice(index, 1);
        that.showModel.isEditChnlsrv = true; // 变化了显示自定义平台扩展保存提示
        that.isneedrouteCheck = true; // 平台自定义扩展变动，自动勾选
        that.formModel.isneedopmoroute = '1';// 平台自定义扩展变动，同步上行路由
      })
    },
    /* 通道重发失败-状态报告blur事件 */
    rptlstBlur () {
      this.frsndModel.rptlst = this.frsndModel.rptlst.replace(/ /g, '').replace(/，|,/g, '\n');
      let list = this.frsndModel.rptlst.split('\n');
      let repeatList = [];
      // 成功的状态报告去除
      for (let i = 0; i < list.length; i++) {
        if (list[i] == 'DELIVRD') {
          this.$message.warning('状态报告:' + list[i] + '表示成功状态不能输入，已将其自动去除！');
          list.splice(i, 1)
        }
      }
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
      this.frsndModel.rptlst = list.filter(function (value, index, list) {
        if (value == '') return false;// 空
        return true;
      }).join('\n');
      if (repeatList.length != 0) {
        this.$message.warning('状态报告列表中，' + repeatList.join('，') + '出现重复，已将其自动去重！');
      }
    },
    /* 提交表单 */
    submitForm (formName) {
      let that = this
      // const loading = that.$loading()
      // 选择了自定义扩展必须有值
      if (that.formModel.issysextrano === '2' && that.formModel.chnlsrvnolst.length == 0) {
        that.$message.error('请新增自定义平台扩展项')
        that.addDialogVisible = true
        return;
      }


      // 匹配通道末尾和平台扩展首位选项与签名映射扩展不能同时选是
      // if (that.formModel.ismatch == "1" && (that.formModel.issignext == "1" || that.formModel.issignext == "2")) {
      //   that.$message.error('匹配通道末尾和平台扩展首位选项与签名映射扩展不能同时选是')
      //   return;
      // }

      this.$refs[formName].validate(function (valid) {
        if (valid) {
          //获取动态参数
          let obj = {}
          for (let i = 0; i < that.showModel.inttpParams.length; i++) {
            let item = that.showModel.inttpParams[i];

            /*根据正则判断是不是正确的URL地址  node by zhl on 2018/9/4*/
            let urlLst = ['IUrl', 'IRptUrl', 'IMoUrl'];
            if (urlLst.indexOf(item.ParamKey) != -1) {
              let reg = /^(?=^.{3,255}$)(http(s)?:\/\/)?[^\s]*$/;

              if (!reg.test(item.ParamValue)) {
                let keyStr = item.ParamKey;
                if (item.ParamKey == 'IUrl')
                  keyStr = 'URL';
                that.$message.error('请检查' + keyStr + '的格式是否正确')
                return false;
              }
            }

            obj[item.ParamKey] = item.ParamValue;
          }
          let logConf = JSON.stringify(obj);
          that.formModel.logconf = logConf;

          /* 保存前将多选控件的值从数组转化成字符串 */
          that.formModel.teletp = that.showModel.teletpShow.join(',');
          that.formModel.province = that.showModel.provinceShow.join(',');
          that.formModel.blklst = that.showModel.phlstlistShow.join(',');

          if (that.formModel.type === 'add') {
            that.addInfo();
          } else {
            that.updateInfo();
          }
        } else {
          that.$message.error('验证错误')
          return false
        }
      })
    },
    /* 重置form */
    resetForm (formName) {
      /* 重置接口类型下的相关参数 */
      this.showModel.inttpParams = "";
      this.showModel.rptPushUrl = "";
      this.showModel.moPushUrl = "";
      //运营商、省份、号码黑名单列表重置
      this.showModel.teletpShow = ['*'];
      this.showModel.phlstlistShow = ['*'];
      this.showModel.provinceShow = ['*'];
      this.formModel.chnlsrvnolst = []
      this.$refs[formName].resetFields();
    },
    /* 刷新接口余额 node by zhl on 2019/1/16 */
    refreshChnlBal () {
      /* 获取接口可用条数 */
      this.getChnlBal(1);
    },
    /* 提交计费附加表单 */
    submitFeeForm (formName) {
      let that = this
      that.loading = true
      this.$refs[formName].validate(function (valid) {
        if (valid) {
          that.UpdateFeeInfo()
        } else {
          that.$message.error('验证错误')
          return false;
        }
      });
      that.loading = false
    },
    /* 通道失败重发提交表单 */
    submitFrsndForm (formName) {
      if (!this.frsndModel.saveEnable && this.frsndModel.state == '1') {
        this.$message.info("当前通道无重发配置，无需停用");
        return false;
      }
      if (this.frsndModel.rptlst == '') {
        this.$message.error("状态报告不可为空");
        return false;
      }
      if (this.frsndModel.rptlst.length > 253) {
        this.$message.error("状态报告长度超长");
        return false;
      }
      var that = this;
      this.$refs[formName].validate(function (valid) {
        if (valid) {
          if (that.frsndModel.resndtype != '2' && that.frsndModel.resndchnlno == that.frsndModel.chnlno) {
            that.$message.error("需要换通道转发的情况下，转发通道不能选择自身,请重新选择");
            return false;
          }
          // 浅拷贝
          var rChnlData = {};
          for (var p in that.frsndModel) {
            rChnlData[p] = that.frsndModel[p];
          }
          // 状态报告换行变逗号
          rChnlData.rptlst = rChnlData.rptlst.split('\n').join(',');
          // 渠道列表数组变逗号 add by sys 20220322
          // rChnlData.inchnllst = rChnlData.inchnllst.join(',');
          that.updateFrsnd(rChnlData)
        }
        else {
          that.$message.error("验证错误");
          return false;
        }
      });
    },
    /* 提交预警配置表单 */
    submitQosForm (formName) {
      let that = this
      that.loading = true
      this.$refs[formName].validate(function (valid) {
        if (valid) {
          that.qosModel.rptbase = "20";
          that.UpdateQosInfo()
        } else {
          that.$message.error('验证错误')
          return false
        }
      })
      that.loading = false
    },
    /* 统计短信内容字数 */
    checkContent () {
      let reg = /(\b\+?1((((3[4-9])|(47)|(5[0-2])|(5[7-9])|(65)|(72)|(78)|(8[2-4])|(8[7-8])|(98))[0-9]{8})|(70[356][0-9]{7}))\b)|(\b\+?1((((3[0-2])|(45)|(5[5-6])|(6[6-7])|(71)|(7[5-6])|(8[5-6]))[0-9]{8})|(70[4789][0-9]{7}))\b)|(\b\+?1((33[0-9])|(49[0-9])|(53[0-9])|(70[0-2])|(73[0-9])|(77[0-9])|(80[0-9])|(81[0-9])|(89[0-9])|(91)[0-9]|(99[0-9]))([0-9]{7})\b)|(\b\+?1((064[0-9]{9})|(44[0-9]{10}))\b)/g;
      let mobiles = this.testModel.phone;
      let count = mobiles.match(reg);
      count = count === null ? 0 : count.length;
      let contentF = this.testModel.content;
      this.testModel.wordcnt = contentF.length;
      this.spanShowContent = '最多可输入500个字符，已输入' + contentF.length + '个字符 (所有号码总计费条数 ' + this.calcMessageCount(contentF.length, count) + ')';
    },
    /*接收号码列表*/
    blurPhonestrlist () {
      let reg = /(\b\+?1((((3[4-9])|(47)|(5[0-2])|(5[7-9])|(65)|(72)|(78)|(8[2-4])|(8[7-8])|(98))[0-9]{8})|(70[356][0-9]{7}))\b)|(\b\+?1((((3[0-2])|(45)|(5[5-6])|(6[6-7])|(71)|(7[5-6])|(8[5-6]))[0-9]{8})|(70[4789][0-9]{7}))\b)|(\b\+?1((33[0-9])|(49[0-9])|(53[0-9])|(70[0-2])|(73[0-9])|(77[0-9])|(80[0-9])|(81[0-9])|(89[0-9])|(91)[0-9]|(99[0-9]))([0-9]{7})\b)|(\b\+?1((064[0-9]{9})|(44[0-9]{10}))\b)/g;
      let mobiles = this.testModel.phone;
      let mobileList = mobiles.match(reg);
      let ydsum = 0, ltsum = 0, dxsum = 0, ioTsum = 0;
      if (mobileList) {
        /*检查是否有重复号码*/
        let repeatMobile = this.checkUniqueMobile(mobileList);
        let showMobiles = mobileList.join(",");
        this.formModel.phone = showMobiles;
        if (repeatMobile.length > 0) {
          this.$message.error(repeatMobile.join(",") + "号码重复！")
          this.spanShowCount = '';
          this.see = '';
        } else {
          let ydMobileList = showMobiles.match(/\+?1((((3[5-9])|(47)|(48)|(5[0-2])|(54)|(5[7-9])|(65)|(72)|(78)|(8[2-4])|(8[7-8])|(98))[0-9]{8})|(((34[0-8])|(70[356]))[0-9]{7}))/g); // mod by zhj 20190215
          if (ydMobileList) {
            ydsum = ydMobileList.length;
            if (this.testModel.teletp.indexOf('1') === -1 && this.testModel.teletp !== '*') {
              this.$message.error('通道不支持移动号码!')
            }
          }
          let ltMobileList = showMobiles.match(/\+?1((((23)|(3[0-2])|(45)|(46)|(5[5-6])|(6[6-7])|(71)|(7[5-6])|(8[5-6]))[0-9]{8})|(70[4789][0-9]{7}))/g); // mod by zhj 20190215
          if (ltMobileList) {
            ltsum = ltMobileList.length;
            if (this.testModel.teletp.indexOf('2') === -1 && this.testModel.teletp !== '*') {
              this.$message.error('通道不支持联通号码!')
            }
          }
          let dxMobileList = showMobiles.match(/\+?1((((33)|(49)|(53)|(62)|(73)|(74)|(77)|(79)|(80)|(81)|(89)|(91)|(95)|(97)|(99))[0-9]{8})|(((349)|(410)|(70[0-2]))[0-9]{7}))/g); // mod by zhj 20190215
          if (dxMobileList) {
            dxsum = dxMobileList.length;
            if (this.testModel.teletp.indexOf('3') === -1 && this.testModel.teletp !== '*') {
              this.$message.error('通道不支持电信号码!')
            }
          }
          //let ioTReg = /\+?106\d{10}/g;
          let ioTMobileList = showMobiles.match(/\+?1((064[0-9]{9})|(44[0-9]{10}))/g); // mod by zhj 20190215
          if (ioTMobileList) {
            ioTsum = ioTMobileList.length;
            if (this.testModel.teletp.indexOf('5') === -1 && this.testModel.teletp !== '*') {
              this.$message.error('通道不支持物联网号码!')
            }
          }
          // this.spanShowCount = "共有号码：" + mobileList.length + "个（移动：" + ydsum + "，联通：" + ltsum + "，电信：" + dxsum + "，物联网卡：" + ioTsum + "）";
          this.spanShowCount = "共有号码：" + mobileList.length + "个（移动/广电：" + ydsum + "，联通：" + ltsum + "，电信：" + dxsum + "）";
          //this.see = "查看";

          /*检查号码不允许超过1000 */
          this.phoneNum = mobileList.length;
          if (this.phoneNum > 1000) {
            this.$message.error('号码数量不能超过1000')
            return;
          }
        }
      } else {
        this.formModel.phone = '';
        this.spanShowCount = '共有号码：0个（移动/广电：0，联通：0，电信：0）';// 去除物联网卡 add by zhy 20231109
        //this.see = "";
      }
      this.checkContent();
    },
    /*通道测试*/
    chnlTest (formName) {
      let that = this
      that.loading = true
      this.$refs[formName].validate((valid) => {
        if (!valid) {
          that.$message.error('验证错误')
          return false;
        } else {
          that.testModel.chnlno = this.formModel.chnlno;
          that.loading = true;
          that.ChnlSendTest(formName)
        }
      });
      that.loading = false
    },
    /* 前往下行 */
    goToMt () {
      this.showRedirect = false;
      this.$router.push('/mtquery')
    },
    //改变重发类型 add by zhy 20230711
    resetRetryType () {
      this.frsndModel.saveEnable = true;
      if (this.frsndModel.changeflag) {
        this.frsndModel.changeflag = false;
        return;
      }
      if (this.frsndModel.resndtype == '1') {
        this.frsndModel.resndchnlno = "";
      } else if (this.frsndModel.resndtype == '2') {
        this.frsndModel.routetype = "1";
        this.frsndModel.resndchnlno = this.frsndModel.chnlno;
      } else if (this.frsndModel.resndtype == '3') {
        this.frsndModel.resndchnlno = "";
        this.frsndModel.maxresndcnt = '0';
      }
      this.getChnlList()
    },
    // 新增消息
    async addInfo () {
      this.formModel.chnlno = '0';

      const formData = new FormData
      for (const i in this.formModel) {
        formData.append(i, this.formModel[i])
      }
      let label = ''
      let name = ''
      for (let i = 0; i < this.formModel.chnlsrvnolst.length; i++) {
        for (const j in this.formModel.chnlsrvnolst[i]) {
          if (j === 'value') {
            label = 'chnlsrvnolst' + '[' + i + ']' + '[' + j + ']' + '[]'
            name = this.formModel.chnlsrvnolst[i][j]
            if (this.formModel.chnlsrvnolst[i][j].length === 0) {
              label = ''
              name = ''
            } else {
              this.formModel.chnlsrvnolst[i][j].forEach((value, index) => {
                formData.append(label, value)
              })
            }
          } else {
            label = 'chnlsrvnolst' + '[' + i + ']' + '[' + j + ']'
            name = this.formModel.chnlsrvnolst[i][j]
            formData.append(label, name)
          }

        }
      }
      const res = await chnlAddInfo(formData)
      if (res.rspcode === '00000') {
        this.$message.success('保存成功')
        this.addroupdateDialog = false
        this.$emit('update:visible', false)
        this.$emit('get-data')
      }
    },
    async updateInfo () {
      let formData = paramsToFormData(this.formModel)
      let label = ''
      let name = ''
      for (let i = 0; i < this.formModel.chnlsrvnolst.length; i++) {
        for (const j in this.formModel.chnlsrvnolst[i]) {
          if (j === 'value') {
            label = 'chnlsrvnolst' + '[' + i + ']' + '[' + j + ']' + '[]'
            name = this.formModel.chnlsrvnolst[i][j]
            if (this.formModel.chnlsrvnolst[i][j].length === 0) {
              label = ''
              name = ''
            } else {
              this.formModel.chnlsrvnolst[i][j].forEach((value, index) => {
                formData.append(label, value)
              })
            }
          } else {
            label = 'chnlsrvnolst' + '[' + i + ']' + '[' + j + ']'
            name = this.formModel.chnlsrvnolst[i][j]
            formData.append(label, name)
          }

        }
      }
      const res = await updateChnlIinfo(formData)
      if (res.rspcode === '00000') {
        this.$message.success('保存成功')
        this.$emit('update:visible', false)
        this.$emit('get-data')
      }
    },
    /* 更新计费附加信息 */
    async UpdateFeeInfo () {
      const formData = paramsToFormData(this.feeModel)
      console.log('formData111:',formData);
      for (let i = 0; i < 3; i++) {
        if(i == '0'){
          formData.append('teletp', '1')
          formData.append('feecost', this.feeModel.ydfeecost)
        }else if (i == '1')
        {
          formData.append('teletp', '2')
          formData.append('feecost', this.feeModel.ltfeecost)
        }else
        {
          formData.append('teletp', '3')
          formData.append('feecost', this.feeModel.dxfeecost)
        }
        const res = await updateFeeInfo(formData)
        if (res.rspcode === '00000') {
          this.$message.success('保存成功')
        }
      }
    },
    // 更新状态失败重发信息
    async updateFrsnd (data) {
      const res = await getfailsave(paramsToFormData(data))
      if (res.rspcode === '00000') {
        this.$message.success('保存成功')
        // await this.GetfrsndInfo(this.id)
      }
    },
    /* 更新预警配置信息 */
    async UpdateQosInfo () {
      const formData = new FormData
      for (const i in this.qosModel) {
        if (i !== 'fqos') {
          formData.append(i, this.qosModel[i])
        }
      }

      let label = ''
      let name = ''
      for (let i = 0; i < this.qosModel.fqos.length; i++) {
        for (const j in this.qosModel.fqos[i]) {
          if (j === 'value') {
            label = 'fqos' + '[' + i + ']' + '[' + j + ']' + '[]'
            name = this.qosModel.fqos[i][j]
            if (this.qosModel.fqos[i][j].length === 0) {
              label = ''
              name = ''
            } else {
              this.qosModel.fqos[i][j].forEach((value, index) => {
                formData.append(label, value)
              })
            }
          } else {
            label = 'fqos' + '[' + i + ']' + '[' + j + ']'
            name = this.qosModel.fqos[i][j]
            formData.append(label, name)
          }

        }
      }
      const res = await updateQosInfo(formData)
      if (res.rspcode === '00000') {
        this.$message.success('保存成功')
      }
    },
    /* 发送测试 */
    async ChnlSendTest (formName) {
      const formData = new FormData
      for (const i in this.testModel) {
        formData.append(i, this.testModel[i])
      }
      const res = await chnlSendTest(formData)

      setTimeout(() => {
        if (res.rspcode === "00000") {
          this.$message.success('发送成功,可点击按钮前往下行短信查看')
          this.retMsgId = res.MsgId;
          this.$refs[formName].resetFields();
          this.showRedirect = true;
        }
        this.loading = false
      }, 2000)
    },
    /* 去除重复号码 */
    checkUniqueMobile (arr) {
      let result = [], hash = {};
      for (let i = 0, elem; (elem = arr[i]) != null; i++) {
        if (!hash[elem]) {
          hash[elem] = true;
        } else {
          if (-1 === result.indexOf(elem)) {
            result.push(elem);
          }
        }
      }
      return result;
    },
    /* 计算短信的条数 */
    calcMessageCount (length, count) {
      if (length <= 0) { // mod by zhj 20190215
        return 0;
      } else if (length <= 70) {
        return 1 * count;
      } else {
        return Math.ceil(length / 67) * count;
      }
    },
    /* 获取接口可用条数 node by zhl on 2019/1/15 */
    async getChnlBal (time) {
      const formData = new FormData
      formData.append('logconf', this.formModel.logconf)
      formData.append('inttp', this.formModel.inttp)
      const res = await getChnlInfo(formData)

      if (res.rspcode === "00000") {
        if (res.HostCode === "000000") {
          /* 给Vue的Data赋值 */
          this.feeModel.balance = res.Balance;
          if (time) {
            this.$message.success('查询成功')
          }
        }
      }
    },
    /* 获取接口协议参数 */
    getInttpInfo (inttpCode) {
      for (let i = 0; i < this.showModel.inttpOptions.length; i++) {
        if (this.showModel.inttpOptions[i].intfcode === inttpCode) {
          return this.showModel.inttpOptions[i];
        }
      }
    },
    /* 获取单条信息 */
    async getInfo (id) {
      const formData = new FormData
      formData.append('chnlno', id)
      const res = await getChnlInfo(formData)

      if (res.rspcode === '00000') {
        /* 给Vue的Data赋值 */
        for (let p in this.formModel) {
          if (res[p]) {
            this.formModel[p] = res[p];
          }
        }
        if (this.currentTab == 'fee') {
          /* 获取接口可用条数 node by zhl on 2019/1/16 */
          await this.getChnlBal();
        }
        if (this.formModel["custno"] && this.formModel["custno"] === this.formModel["chnlno"]) {
          this.formModel["iscustno"] = "0";
        } else {
          this.formModel["iscustno"] = "1";
        }
        // 是否显示自定义扩展模块
        if (this.formModel.issysextrano === '2') {
          this.showSysextrano = true;
        }

        /* 是否需要加载接口协议数据（只有第一次加载的时候需要） */
        this.showModel.needLoadInttpData = true;
        // // 显示接口类型内容
        this.inttpChange(this.formModel.inttp)

        /* 多选控件设置值 */
        this.showModel.teletpShow = res.teletp.replace(/^,*|,*$/g, "").split(',');
        this.showModel.provinceShow = res.province.replace(/^,*|,*$/g, "").split(',');
        this.showModel.phlstlistShow = res.blklst.replace(/^,*|,*$/g, "").split(',');

        this.testModel.teletp = res.teletp;

      }
    },
    /* 获取计费附加单条信息 */
    async GetFeeInfo (id) {
      const formData = new FormData
      formData.append('chnlno', id)
      const res = await getFeeInfo(formData)
      if (res.rspcode === '00000') {
        /* 给Vue的Data赋值 */
        this.feeModel.chnlno = id
        let Arr = Object.values(res)
        let arrObject = Arr.filter(function(item) {
          return typeof item === 'object' && !Array.isArray(item)
        })
        // 循环遍历
        arrObject.forEach((item, index) => {
          console.log("item",item)
            if(item.teletp == '1') 
            {   // 移动
              this.feeModel.ydfeecost = item.feecost
            } else if(item.teletp == '2') 
            {  // 联通
              this.feeModel.ltfeecost = item.feecost
            } else {
              this.feeModel.dxfeecost = item.feecost   // 电信
            }
          })
         console.log(this.feeModel)
      }
    },
    /* 获取通道失败重发单条信息 add by zhy 20230711 */
    async GetfrsndInfo (id) {
      let that = this
      const formData = new FormData
      formData.append('chnlno', id)
      const res = await getfailresend(formData)
      if (res.rspcode === "00000") {
        // if (res.chnlno) {
        //   this.frsndModel.state = res.state;
        //   this.frsndModel.intvl = res.intvl;
        //   this.frsndModel.rptlst = res.rptlst.replace(/^,*|,*$/g, "");;
        //   this.frsndModel.maxresndcnt = res.maxresndcnt;
        //   this.frsndModel.saveEnable = true;
        //   this.frsndModel.routetype = res.routetype;
        //   this.frsndModel.changeflag = true;
        //   this.frsndModel.resndtype = res.resndtype;
        //   this.frsndModel.resndchnlno = res.resndchnlno;
        //   this.rptlstBlur(); // 状态报告逗号变换行
        // }
        if (res.chnlno) {
          that.frsndModel.chnlno = res.chnlno;
          that.frsndModel.intvl = res.intvl;
          that.frsndModel.maxresndcnt = res.maxresndcnt;
          that.frsndModel.resndchnlno = res.resndchnlno;
          that.frsndModel.resndtype = res.resndtype;
          that.frsndModel.routetype = res.routetype;
          that.frsndModel.rptlst = res.rptlst;
          that.frsndModel.state = res.state;
          that.frsndModel.changeflag = true;
          that.frsndModel.saveEnable = true;
          that.rptlstBlur(); // 状态报告逗号变换行
        }
        else {
          that.frsndModel.chnlno = id;
        }
      }
    },
    /* 获取预警配置单条信息 */
    async GetQosInfo (id) {
      const formData = new FormData
      formData.append('chnlno', id)
      const res = await getQosInfo(formData)
      if (res.rspcode === '00000') {
        /* 给Vue的Data赋值 */
        for (let p in this.qosModel) {
          if (res[p]) {
            this.qosModel[p] = res[p];
          }
        }
        this.FQosName.forEach(function (value1, index) {      //将前端配置好的name赋值给fqos数组中的name字段
          res['fqos'].forEach(function (item) {
            if (item['field'] === value1['field']) {
              item['name'] = value1['name'];
            }
          });
        });
      }
    },
    // 获取状态码
    async GetErrorCoeList () {
      this.showModel.errorCodeList = []

      const formData = new FormData
      formData.append('intfin', '')
      const res = await getErrorCoeList(formData)

      if (res.rspcode === '00000') {
        for (let i = 0; i < res.data.length; i++) {
          if (this.showModel.errorCodeList.indexOf(res.data[i].intfin) === -1) {
            this.showModel.errorCodeList.push(res.data[i].intfin)
          }
        }
      }
    },
    /* 获取省份列表 */
    async GetProvinceLst () {
      this.showModel.provinceOptions = [{ value: '*', label: '全国' }]
      const res = await getProvinceLst()
      if (res.rspcode === '00000') {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.provinceOptions.push({ value: res.data[i].code, label: res.data[i].name })
        }
      }
    },
    /* 获取名单列表 */
    async GetLstcodeLst () {
      this.showModel.phlstOptions = [{ value: '*', label: '全部' }]

      const formData = new FormData
      formData.append('Branch', '*')
      const res = await getLstcodeLst(formData)
      if (res.rspcode === '00000') {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.phlstOptions.push({
            value: res.data[i].lstcode,
            label: res.data[i].lstcode + '-' + res.data[i].lstname
          })
        }
      }
    },
    // 获取通道模板列表
    async GetInttpList () {
      this.showModel.inttpOptions = []
      const formData = new FormData
      formData.append('allowout', '1')
      const res = await getInttpList(formData)
      if (res.rspcode === '00000') {
        let data = res.data
        for (let i = 0; i < data.length; i++) {
          this.showModel.inttpOptions.push({
            intfcode: data[i].intfcode,
            intfname: data[i].intfcode + '-' + data[i].intfname,
            chnlprmtpl: data[i].chnlprmtpl,             //失败表达式
            fintf: data[i].fintf,
            rptPushUrl: data[i].rptPushUrl,
            moPushUrl: data[i].moPushUrl,
            sretryexpr: data[i].sretryexpr               //失败表达式
          })
        }
      }
    },
    /* 是否独占用户 */
    iscustnoChange (data) {
      if (data === "0") {
        this.formModel.custno = '*';
      }
    },
    /* 失败重发 重发通道输入框清空 add by zhy 20230711 */
    resetRetryChnlNo () {
      this.frsndModel.resndchnlno = "";
      this.$refs['resndchnlnos'].resetField();
      this.$nextTick(() => {
        this.$refs['resndchnlnos'].resetField();
        this.frsndModel.resndchnlno = "";
      })
    },

    /* 获取通道组列表 add by zhy 20230711 */
    getChnlGrpList () {
      this.showModel.channelgrpListOptions = [];
      getCommonChnlGrpList().then(res => {
        res.data.forEach((item, index) => {
          let status = ''
          if (item.state == '1') {
            status = '(已停用)'
          }
          item.value = item.chnlgrpno
          item.label = `${item.chnlgrpno}${status} - ${item.chnlgrpname}`
        })
        this.showModel.channelgrpListOptions = res.data
      })
      // commonData.getCommonChnlGrpList(this.showModel.channelgrpListOptions, false, true); // 显示停用 add by sys 20201011
    },
    /* 获取通道列表 add by zhy 20230711 */
    getChnlList () {
      this.showModel.channelListOptions = [];
      getCommonChannelList().then(res => {
        res.data.forEach((item, index) => {
          let status = ''
          if (item.state == '1') {
            status = '(已停用)'
          }
          item.value = item.chnlno
          item.label = `${item.chnlno}${status} - ${item.chnlname}`
          item.servno = item.servno
        })
        this.showModel.channelListOptions = res.data
      })
      // commonData.getCommonChnlGrpList(this.showModel.channelgrpListOptions, false, true); // 显示停用 add by sys 20201011
    },
    /* 二批次-新增切换选项变化事件 add by zhy 20230711 */
    isswitchchnlChange () {
      var that = this;
      this.showModel.isShowUnsndlmt = false;
      /* 限额参数条件的显示修改 edit by czd 20200331 */
      for (var key in that.showModel.autoChangeChnlOptions) {
        var value = that.showModel.autoChangeChnlOptions[key];
        if (this.formModel.isswitchchnl == '5') {
          that.showModel.isShowUnsndlmt = true;
          return;
        }
      }
    },
    /* 新增备份通道 add by zhy 20230711 */
    addBakChannel () {
      this.rbakModel.rowInfos.push({ chnlno: '', weight: '100', status: "0" })
    },
    /* 备份通道提交表单 */
    submitRbakForm (formName) {
      //验证启用的备份通道，权重值是否为100
      var totalWeight = 0;
      for (var i = 0; i < this.rbakModel.rowInfos.length; i++) {
        if (!this.rbakModel.rowInfos[i].chnlno) {
          this.$message.error('请选择通道！');
          return;
        }
        if (this.rbakModel.rowInfos[i].status === "0") {
          // 权重不能为小数 add by czd 2020/7/10
          if (String(this.rbakModel.rowInfos[i].weight).indexOf('.') > 0) {
            this.$message.error("启用的备份通道权重不能为小数，请您调整！");
            return;
          }
          totalWeight = totalWeight + parseInt(this.rbakModel.rowInfos[i].weight);
        }
      }
      if (totalWeight !== 100) {
        this.$message.error("启用的备份通道权重总和不等于100，请您调整！");
        return;
      }

      // 滞留切换次数上限、滞留限额不能为小数  add by czd 2020/7/10
      if (String(this.formModel.unsndlmt).indexOf('.') > 0) {
        this.$message.error("滞留限额不能为小数");
        return;
      }

      if (String(this.formModel.autotranslmt).indexOf('.') > 0) {
        this.$message.error("滞留切换次数上限不能为小数");
        return;
      }

      var bkchnllist = [];
      for (var i = 0; i < this.rbakModel.rowInfos.length; i++) {
        var bkchnl = {};
        bkchnl.ChnlNo = this.rbakModel.chnlno;
        bkchnl.BkChnlNo = this.rbakModel.rowInfos[i].chnlno;
        bkchnl.Wt = this.rbakModel.rowInfos[i].weight;
        bkchnl.State = this.rbakModel.rowInfos[i].status;
        bkchnl.servno = this.rbakModel.rowInfos[i].servno;
        bkchnllist.push(bkchnl);
      }
      let params = {}
      params.chnlno = this.formModel.chnlno
      params.isswitchchnl = this.formModel.isswitchchnl
      params.unsndlmt = this.formModel.unsndlmt
      params.autotranslmt = this.formModel.autotranslmt
      params.bkchnllist = JSON.stringify(bkchnllist)
      othersave(paramsToFormData(params)).then(rsp => {
        if (rsp.rspcode === "00000") {
          this.$message.success('保存成功');
        }
      })
    },

    /* 获取备份通道单条信息 */
    getbakchannel (id) {
      let params = {}
      params.chnlno = id
      getbakchannel(paramsToFormData(params)).then(res => {
        if (res.rspcode === "00000") {
          /* 给Vue的Data赋值 */
          var bkchnllist = [];
          this.formModel.chnlno = id;
          for (var i = 0; i < res.data.length; i++) {
            var bkchnl = {};
            bkchnl.chnlno = res.data[i].bkchnlno;
            bkchnl.weight = res.data[i].wt;
            bkchnl.status = res.data[i].state;
            bkchnl.servno = res.data[i].servno;
            bkchnllist.push(bkchnl);
          }
          this.rbakModel.rowInfos = bkchnllist;
        }
        // else {
        //   /* 弹出框提示错误 */
        //   this.$message.error(res.rspmsg);
        // }
      })
    },
    //延迟间隔没有内容
    intvlBlur () {
      if (!this.frsndModel.intvl) {
        this.frsndModel.intvl = '1'
      }
    },
    //重发次数没有内容
    maxresndcntChange () {
      if (!this.frsndModel.maxresndcnt) {
        this.frsndModel.maxresndcnt = '1'
      }
    }
  }
}
</script>

<style scoped>
.collapse {
  background-color: #1ab394;
  border-radius: 4px;
  line-height: 30px;
  padding: 5px 10px;
  color: white;
  font-weight: 500;
}
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
::v-deep.el-form-item.foldLabel .el-form-item__label {
  white-space: pre-line; /*换行显示*/
  height: 32px; /*设置lable高度，与input高度一样*/
  line-height: 32px !important; /*设置行高为label高度的一半（有n行就是label高度的1/n）*/
}
/*禁用下的字体颜色*/
/deep/ .el-input.is-disabled .el-input__inner {
  color: #333333;
}

/deep/ .el-dialog__wrapper {
  overflow: hidden;
}
</style>
<style>
@media screen and (min-width: 1201px) {
  .addorupdate {
    /*top: -10vh;*/
    width: 70%;
    height: 98vh;
  }
  .dialog-content {
    max-height: 80vh;
    overflow-y: auto;
    padding-right: 10px;
  }
}
@media screen and (max-width: 1301px) {
  .addorupdate {
    /*top: -10vh;*/
    width: 80%;
    height: 98vh;
  }
  .dialog-content {
    max-height: 75vh;
    overflow-y: auto;
    padding-right: 10px;
  }
}
</style>
