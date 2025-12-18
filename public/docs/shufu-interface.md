# 独角兽Http接口

## 1.OSB实时短信发送

           两种方式取得报文。
    
           1、ESB通过http请求发送至短信平台
    
           2、短信平台定期到ESB队列MQ中获取报文。使用IBM MQ队列。
    
           3、userReferenceNumber作为短信平台批次号使用

## 1.1.请求地址

http://host:8080/gznx/SmsMt

## 1.2.请求报文

## 1.2.1.报文格式：

| 父标签           | 标签域                     | 含义             | 备注                                                         | 是否必填                     |
| ---------------- | -------------------------- | ---------------- | ------------------------------------------------------------ | ---------------------------- |
|                  | transaction                |                  | 根节点                                                       |                              |
| transaction      | header                     |                  |                                                              |                              |
| header           | version                    |                  |                                                              |                              |
|                  | message                    | OSB报文控制信息  | 节点下包含OSB报文控制信息，结构固定                          |                              |
| message          | msgType                    | 请求报文编号     |                                                              |                              |
|                  | msgId                      | 报文msgId        |                                                              |                              |
|                  | sndDt                      | 发起日期         |                                                              |                              |
|                  | sndTm                      | 发起时间         |                                                              |                              |
|                  | callTyp                    |                  |                                                              |                              |
|                  | appCd                      | 提供服务系统编号 |                                                              |                              |
|                  | reqAppCd                   | 发起服务系统编号 |                                                              |                              |
|                  | reserve                    | 预留             |                                                              |                              |
| header           | security                   |                  |                                                              |                              |
| security         | loginUser                  | 用户名           | OSB分配                                                      |                              |
|                  | requestIp                  | IP地址           | 请求OSB端的服务IP地址                                        |                              |
| header           | signature                  | 签名             | 报文体的签名校验值                                           |                              |
| transaction      | body                       |                  |                                                              |                              |
| body             | request                    |                  |                                                              |                              |
| request          | vocationalHeader           |                  |                                                              |                              |
| vocationalHeader | serviceCode                | 交易码           |                                                              |                              |
|                  | tfOrigChannel              | 菜单系统         |                                                              |                              |
|                  | menuCode                   | 前端显示码       |                                                              |                              |
|                  | tranName                   | 前台名称         |                                                              |                              |
|                  | origExternalTask           | 前台交易码       |                                                              |                              |
|                  | tfChannel                  | 渠道类型         |                                                              |                              |
|                  | externalTask               | 渠道交易码       |                                                              |                              |
|                  | externalBranchCode         | 交易机构         |                                                              |                              |
|                  | userId                     | 交易员           |                                                              |                              |
|                  | checker                    | 复核员           |                                                              |                              |
|                  | authorizer                 | 授权员           |                                                              |                              |
|                  | authCode                   | 授权码           |                                                              |                              |
|                  | revwCode                   | 复核码           |                                                              |                              |
|                  | postingDateText            | 核心系统日期     |                                                              |                              |
|                  | xipDate                    | 对账日期         |                                                              |                              |
|                  | userReferenceNumber        | 流水号           |                                                              |                              |
| request          | xfaceTradeDTO              |                  |                                                              |                              |
| xfaceTradeDTO    | smsMT                      | DTO名称          | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字） |                              |
| smsMT            | mobileTeleNumber           | 手机号码         | 11位手机号码（建议去除前后空格）                             | 是                           |
|                  | title                      | 户名             |                                                              | 否                           |
|                  | acctNo                     | 账号             |                                                              | 否                           |
|                  | tfHomeBranch               | 机构代码         | validateType=0时必填，validateType=1时可选填。               | 是                           |
|                  | chnlType                   | 系统渠道类型     | 柜面、ATM、POS、网上银行、信贷                               | 否                           |
|                  | channelCode                | 系统渠道代码     | 系统编码（如：核心为：host）-需与银信通平台联系配置          | 是                           |
|                  | channelName                | 系统渠道名称     | 系统名称                                                     | 否                           |
|                  | bcodeType                  | 业务渠道类型     | 理财、                                                       |否                           |
|                  | bcode                      | 业务渠道代码     | 业务渠道编码（如：理财为：LCDX） ，未传时默认为：WDYDX       | 否                           |           
|                  | bcodelName                 | 业务渠道名称      | 业务渠道名称                                                | 否                           |
|                  | txnType                    | 业务类型         | 外部交易代码                                                 | 否                           |
|                  | startTime                  | 发送起始时间     | 如090000表示9:00:00开始可以发送                              | 否                           |
|                  | endTime                    | 发送结束时间     | 如170000表示17:00:00前可以发送                               | 否                           |
|                  | atTime                     | 定时发送时间     | 大于当前时间定时发送、小于等于当前时间立即发送20160718090000 | 否                           |
|                  | level                      | 优先级           | 数值越小越优先，默认5，不传时默认值，传优先级时按照传的值。  | 否                           |
|                  | transactionDate            | 交易日期         | 如20150102                                                   | 否                           |
|                  | transactionTime            | 交易时间         | 如080000                                                     | 否                           |
|                  | amount                     | 交易金额         |                                                              | 否                           |
|                  | availableBalance           | 账户余额         |                                                              | 否                           |
|                  | tfAcNo                     | 对方账号         |                                                              | 否                           |
|                  | transferToName             | 对方户名         |                                                              | 否                           |
|                  | transactionMode            | 转存取标识       | 如：存款取款转入转出增加（操作错误后更正）减少（操作错误后更正） | 否                           |
|                  | transactionReferenceNumber | 交易流水号       |                                                              | 否                           |
|                  | fee                        | 手续费           |                                                              | 否                           |
|                  | templateId                 | 短信模版ID       | 传WEB端配置的模板ID                                          | 模板短信必填，非模板短信不填 |
|                  | operator                   | 操作员           |                                                              | 否                           |
|                  | msg                        | 消息             | 短信内容，当选择模板短信，模板ID非空时，该字段不填。         | 非模板短信必填，模板短信不填 |
|                  | validateType               | 验证类型         | 验证判断是否有短信签约关系(是，否)                           | 是                           |
|                  | isSendFlag                 | 是否立即发送     | 0-立即发送，1-定时发送（按照银信通系统设定的工作时段发送），2-按照传送的指定时间发送（startTime、endTime，atTime） | 是                           |
|                  | isRspFlag                  | 是否需要回应报文 | 0-不发送，1-发送                                             | 否                           |
|                  | memo                       | 备注字段         |                                                              | 否                           |
|                  | txnName                    | 业务名称         |                                                              | 否                           |
|                  | spId                       | 通道             | （如不填默认为2省内通道）2-省内通道，1-第三方通道            | 否                           |
|                  | reserve                    | 预留             | 预留                                                         | 否                           |

说明：

整个报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下需要包含一个request管理节点。

request节点下，现在必须包含两个管理节点：vocationalHeader和xfaceTradeDTO。

1、 vocationalHeader节点下的结构是固定的，对于请求方来说，里面的一些节点需要尽可能的填写，如果有些字段的值无法获取，可以不填。

2、 xfaceTradeDTO下必须要有一个管理节点（示例中是dtoname），这个管理节点的名称，应该是自己渠道内唯一的（需要注意命名规则，和普通变量的命名规则相仿，开头不应该为数字），dtoname下面的内容，是各系统定义的交易要素。

## 1.2.2.报文示例：

## 1.2.2.1.模板短信发送示例

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000010.01</msgType>
      <msgId>HOST20191108003035571234</msgId>
      <sndDt>20191108</sndDt>
      <sndTm>025925191</sndTm>
      <callTyp>SYN</callTyp>
      <appCd>SMSS</appCd>
      <reqAppCd>HOST</reqAppCd>
    </message>
    <security>
      <loginUser>HOST</loginUser>
      <requestIp>11.10.32.12</requestIp>
    </security>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <serviceCode>00000001</serviceCode>
        <tfChannel>HOST</tfChannel>
        <externalTask>SMSS0001</externalTask>
        <externalBranchCode>9999999</externalBranchCode>
        <userId>99999999</userId>
        <postingDateText>0</postingDateText>
        <xipDate>20191108</xipDate>
        <userReferenceNumber>HOST20191108000003035571234</userReferenceNumber>
        <trackNumber>HOST20191108000003035571234</trackNumber>
      </vocationalHeader>
      <xfaceTradeDTO>
        <smsMT>
          <acctNo>8709</acctNo>
          <acctType>卡</acctType>
          <amount>30</amount>
          <availableBalance>1234.96</availableBalance>
          <channelCode>HOST</channelCode>
          <channelName>核心系统</channelName>
          <chnlType>统一支付平台</chnlType>
		  <bcode>LCDX</bcode>
          <endTime />
          <errTimes />
          <fee>财付通</fee>
          <isRspFlag>0</isRspFlag>
          <isSendFlag>0</isSendFlag>
          <level>1</level>
          <maxErrTimes />
          <memo>(财付通)</memo>
          <mobileTeleNumber>13985721234</mobileTeleNumber>
          <newMobile />
          <oldMobile />
          <operator />
          <pwdErrTimes />
          <reserve>统一支付平台</reserve>
          <reserve2>网联</reserve2>
          <reserve3>财付通</reserve3>
          <startTime />
          <templateId>99</templateId>
          <tfAcNo>1000049901</tfAcNo>
          <tfHomeBranch>2360002</tfHomeBranch>
          <title>陈恒啊</title>
          <tradeName />
          <transactionDate>08</transactionDate>
          <transactionMode>支出</transactionMode>
          <transactionReferenceNumber />
          <transactionTime>14:59</transactionTime>
          <transferToName>微信转账</transferToName>
          <txnName />
          <txnType>转账</txnType>
          <validDay />
          <validateType>0</validateType>
        </smsMT>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>
```



## 1.2.2.2.普通短信发送示例

```
<transaction>
  <header>
    <security>
      <loginUser>AMMT</loginUser>
      <requestIp>11.18.15.12</requestIp>
    </security>
    <signature />
    <message>
      <sndDt>20191108</sndDt>
      <msgType>00000001</msgType>
      <reqAppCd>AMMT</reqAppCd>
      <reserve />
      <msgId>AMMT20191108030001291234</msgId>
      <appCd>SMSS</appCd>
      <sndTm>134331234</sndTm>
      <callTyp>SYN</callTyp>
    </message>
    <version>1.0</version>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <postingDateText>20191108</postingDateText>
        <origExternalTask>00000001</origExternalTask>
        <authCode />
        <trackNumber>AMMT20191108030001291234</trackNumber>
        <serviceCode>textMessage</serviceCode>
        <authorizer />
        <revwCode />
        <checker />
        <tfOrigChannel>AMMT</tfOrigChannel>
        <userId>134021</userId>
        <xipDate>20191108</xipDate>
        <tfChannel>AMMT</tfChannel>
        <tranName />
        <externalTask>00000001</externalTask>
        <menuCode />
        <userReferenceNumber>AMMT20191108030001298151</userReferenceNumber>
        <externalBranchCode>2600007</externalBranchCode>
      </vocationalHeader>
      <xfaceTradeDTO>
        <smsMT>
          <msg>您本次办理业务的验证码为841234</msg>
          <validateType>0</validateType>
          <fee />
          <tfHomeBranch>2600007</tfHomeBranch>
          <memo />
          <txnType />
          <title />
          <transactionTime />
          <templateId />
          <operator />
          <availableBalance />
          <isRspFlag />
          <acctNo />
          <transferToName />
          <isSendFlag>Y</isSendFlag>
          <reserve />
          <startTime>1440</startTime>
          <txnName />
          <channelCode>AMMT</channelCode>
		  <bcode>LCDX</bcode>
          <amount />
          <level />
          <transactionMode />
          <transactionReferenceNumber />
          <transactionDate />
          <spId />
          <mobileTeleNumber>15916781234</mobileTeleNumber>
          <atTime />
          <channelName />
          <endTime />
          <tfAcNo />
        </smsMT>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>

```



## 1.3.应答报文

## 1.3.1.报文格式：

| 父标签        | 标签域                   | 含义               | 备注                                |
| ------------- | ------------------------ | ------------------ | ----------------------------------- |
|               | transaction              |                    | 根节点                              |
| transaction   | header                   |                    |                                     |
| header        | version                  |                    |                                     |
|               | message                  | OSB报文控制信息    | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号           |                                     |
|               | msgRef                   | 接受方业务系统编码 |                                     |
|               | callTyp                  |                    |                                     |
|               | reserve                  | 预留               |                                     |
| header        | status                   |                    | 报文状态信息                        |
| status        | retCd                    | 返回码             |                                     |
|               | desc                     | 返回信息           |                                     |
|               | appCd                    | 错误发生系统编号   |                                     |
|               | wrapperFailDetailMessage | 错误详细信息       |                                     |
| header        | signature                | 签名               | 报文体的签名校验值                  |
| transaction   | body                     |                    |                                     |
| body          | response                 |                    |                                     |
| response      | xfaceTradeDTO            |                    |                                     |
| xfaceTradeDTO | responseDTO              |                    |                                     |
| responseDTO   | errCode                  | 错误码             | 必填                                |
|               | errInfo                  | 错误描述           |                                     |
|               | count                    | 下发条数           |                                     |
|               | msgId                    | 报文msgId         |                                      |
|               | transactionReferenceNumber | 交易流水号       |                                      |

说明：

与请求报文一样，应答报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下必须要包含response/ xfaceTradeDTO/responseDTO管理节点，这几个节点的名称，都是固定的。在responseDTO节点下的字段内容，各系统根据交易应答业务要素自己定义。

## 1.3.2.报文示例：

## 1.3.2.1.模板短信应答示例：

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000011.01</msgType>
      <msgRef>HOST20191108003035571962</msgRef>
      <callTyp>SYN</callTyp>
      <reserve />
    </message>
    <status>
      <retCd>000000</retCd>
      <desc>交易成功</desc>
      <appCd>OSB</appCd>
      <wrapperFailDetailMessage />
    </status>
    <signature />
  </header>
  <body>
    <response>
      <xfaceTradeDTO>
        <responseDTO>
          <errCode>0</errCode>
          <count>1</count>
          <msgId></msgId>
          <transactionReferenceNumber></transactionReferenceNumber>
        </responseDTO>
      </xfaceTradeDTO>
    </response>
  </body>
</transaction>
```



## 1.3.2.2.普通短信应答示例：

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>SMSS0000000101</msgType>
      <msgRef>MONITOR201911081310183410010</msgRef>
      <callTyp>SYN</callTyp>
      <reserve />
    </message>
    <status>
      <retCd>0</retCd>
      <desc />
      <appCd>SMSS</appCd>
      <wrapperFailDetailMessage />
    </status>
    <signature />
  </header>
  <body>
    <response>
      <xfaceTradeDTO>
        <responseDTO>
          <errCode>0</errCode>
          <count>1</count>
          <msgId></msgId>
          <transactionReferenceNumber></transactionReferenceNumber>
        </responseDTO>
      </xfaceTradeDTO>
    </response>
  </body>
</transaction>
```



## 1.4.错误代码

| 网关错误代码 | 错误描述             | 备注              |
| ------------ | -------------------- | ----------------- |
| 0            | 发送成功             |                   |
| 3000         |                      |                   |
| 3001         | 报文要素不够         |                   |
| 3002         | 解析报文错误         |                   |
| 3003         | 唯一序号重复         |                   |
| 3004         | 报文超长             |                   |
| 3005         | 报文长度错误         |                   |
| 3006         | 渠道被禁用           |                   |
| 3007         | 错误的账号类型       |                   |
| 3008         | 渠道未配置           |                   |
| 3009         | 错误的转存取标识     |                   |
| 3010         | 错误的存储类型       |                   |
| 3011         | 报文长度错误         |                   |
| 3012         | 机构号错误           | (不足7位或者为空) |
| 3013         | 未签约               |                   |
| 3014         | 已解约               |                   |
| 3015         | 错误的模板ID         |                   |
| 3016         | 手机号和机构号不匹配 |                   |
| 3017         | 错误的post请求       |                   |
| 3018         | 错误的请求头         |                   |
| 9001         | 通信异常             | 延时3秒后重发     |
| 9002         | 数据库错误           | 延时3秒后重发     |
| 9003         | 系统繁忙             | 延时3秒后重发     |





## 2.OSB实时短信发送（新省联社）

## 2.1.请求地址

http://host:8080/gznx/SmsMt2

## 2.2.请求报文

## 2.2.1.报文格式：

| 父标签           | 标签域              | 含义             | 备注                                                         | 是否必填                                               |
| ---------------- | ------------------- | ---------------- | ------------------------------------------------------------ | ------------------------------------------------------ |
|                  | transaction         |                  | 根节点                                                       |                                                        |
| transaction      | header              |                  |                                                              |                                                        |
| header           | version             |                  |                                                              |                                                        |
|                  | message             | OSB报文控制信息  | 节点下包含OSB报文控制信息，结构固定                          |                                                        |
| message          | msgType             | 请求报文编号     |                                                              |                                                        |
|                  | msgId               | 报文msgId        |                                                              |                                                        |
|                  | sndDt               | 发起日期         |                                                              |                                                        |
|                  | sndTm               | 发起时间         |                                                              |                                                        |
|                  | callTyp             |                  |                                                              |                                                        |
|                  | appCd               | 提供服务系统编号 |                                                              |                                                        |
|                  | reqAppCd            | 发起服务系统编号 |                                                              |                                                        |
|                  | reserve             | 预留             |                                                              |                                                        |
| header           | security            |                  |                                                              |                                                        |
| security         | loginUser           | 用户名           | OSB分配                                                      |                                                        |
|                  | requestIp           | IP地址           | 请求OSB端的服务IP地址                                        |                                                        |
| header           | signature           | 签名             | 报文体的签名校验值                                           |                                                        |
| transaction      | body                |                  |                                                              |                                                        |
| body             | request             |                  |                                                              |                                                        |
| request          | vocationalHeader    |                  |                                                              |                                                        |
| vocationalHeader | serviceCode         | 交易码           |                                                              |                                                        |
|                  | tfOrigChannel       | 菜单系统         |                                                              |                                                        |
|                  | menuCode            | 前端显示码       |                                                              |                                                        |
|                  | tranName            | 前台名称         |                                                              |                                                        |
|                  | origExternalTask    | 前台交易码       |                                                              |                                                        |
|                  | tfChannel           | 系统渠道类型         |                                                              |                                                        |
|                  | bcode               | 业务渠道类型         |                                                              |                                                        |
|                  | externalTask        | 渠道交易码       |                                                              |                                                        |
|                  | externalBranchCode  | 交易机构         |                                                              |                                                        |
|                  | userId              | 交易员           |                                                              |                                                        |
|                  | checker             | 复核员           |                                                              |                                                        |
|                  | authorizer          | 授权员           |                                                              |                                                        |
|                  | authCode            | 授权码           |                                                              |                                                        |
|                  | revwCode            | 复核码           |                                                              |                                                        |
|                  | postingDateText     | 核心系统日期     |                                                              |                                                        |
|                  | xipDate             | 对账日期         |                                                              |                                                        |
|                  | userReferenceNumber | 流水号           |                                                              |                                                        |
| request          | xfaceTradeDTO       |                  |                                                              |                                                        |
| xfaceTradeDTO    | Nsmsmt              | DTO名称          | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字） |                                                        |
| Nsmsmt           | mobileTeleNumber    | 手机号码         | 11位手机号码（建议去除前后空格）                             | 是                                                     |
|                  | tfHomeBranch        | 机构代码         | 必填                                                         | 是                                                     |
|                  | productCode         | 产品代码         | (CDDX-动账短信、C00001-预警短信、ZFDX-祝福短信、YXDX-营销短信、TZDX-通知短信、JSDX-即使短信、PLDX-批量短信、JKDX-监控短信、YZMDX-验证码短信)          | 是                                                     |
|                  | tmpCode             | 模板编号         | 短信平台模板编号                                             | 否，如果有模板编号为模板短信，无模板编号则为全内容短信 |
|                  | msg                 | 短信内容         | 短信内容                                                     | 否                                                         |    
|                  | paramtersDTO        | 变量参数         | 变量参数                                                     | 变量参数节点                                           |
|                  | sendTime            | 发送时间         | 短信发送时间，为空则立即发送                                 | 否                                                     |

说明：

整个报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下需要包含一个request管理节点。

request节点下，现在必须包含两个管理节点：vocationalHeader和xfaceTradeDTO。

1、 vocationalHeader节点下的结构是固定的，对于请求方来说，里面的一些节点需要尽可能的填写，如果有些字段的值无法获取，可以不填。

2、 xfaceTradeDTO下必须要有一个管理节点（示例中是dtoname），这个管理节点的名称，应该是自己渠道内唯一的（需要注意命名规则，和普通变量的命名规则相仿，开头不应该为数字），dtoname下面的内容，是各系统定义的交易要素。

parametersDTO下为参数节点，参数在全网短信平台配置



## 2.2.2.报文示例：

## 2.2.2.1.模板短信发送示例：

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000010.01</msgType>
      <msgId>HOST20191108003035571234</msgId>
      <sndDt>20191108</sndDt>
      <sndTm>025925191</sndTm>
      <callTyp>SYN</callTyp>
      <appCd>SMSS</appCd>
      <reqAppCd>HOST</reqAppCd>
    </message>
    <security>
      <loginUser>HOST</loginUser>
      <requestIp>11.10.32.12</requestIp>
    </security>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <serviceCode>00000001</serviceCode>
        <tfChannel>HOST</tfChannel>
		<bcode>LCDX</bcode>
        <externalTask>SMSS0001</externalTask>
        <externalBranchCode>9999999</externalBranchCode>
        <userId>99999999</userId>
        <postingDateText>0</postingDateText>
        <xipDate>20191108</xipDate>
        <userReferenceNumber>HOST20191108000003035571234</userReferenceNumber>
        <trackNumber>HOST20191108000003035571234</trackNumber>
      </vocationalHeader>
      <xfaceTradeDTO>
        <Nsmsmt>
          <mobileTeleNumber>15874030009</mobileTeleNumber>
          <tfHomeBranch>8990006</tfHomeBranch>
          <productCode>JSDX</productCode>
          <tmpCode>TEST001</tmpCode>
          <msg />
          <paramtersDTO>
            <canshu1>参数1</canshu1>
            <canshu2>参数2</canshu2>
            <canshu3>参数3</canshu3>
            <canshu4>参数4</canshu4>
          </paramtersDTO>
          <sendTime />
        </Nsmsmt>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>

```



## 2.2.2.2.普通短信发送示例：

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000010.01</msgType>
      <msgId>HOST20191108003035571234</msgId>
      <sndDt>20191108</sndDt>
      <sndTm>025925191</sndTm>
      <callTyp>SYN</callTyp>
      <appCd>SMSS</appCd>
      <reqAppCd>HOST</reqAppCd>
    </message>
    <security>
      <loginUser>HOST</loginUser>
      <requestIp>11.10.32.12</requestIp>
    </security>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <serviceCode>00000001</serviceCode>
        <tfChannel>HOST</tfChannel>
		<bcode>LCDX</bcode>
        <externalTask>SMSS0001</externalTask>
        <externalBranchCode>9999999</externalBranchCode>
        <userId>99999999</userId>
        <postingDateText>0</postingDateText>
        <xipDate>20191108</xipDate>
        <userReferenceNumber>HOST20191108000003035571234</userReferenceNumber>
        <trackNumber>HOST20191108000003035571234</trackNumber>
      </vocationalHeader>
      <xfaceTradeDTO>
        <Nsmsmt>
          <mobileTeleNumber>15874030009</mobileTeleNumber>
          <tfHomeBranch>8990006</tfHomeBranch>
          <productCode>JSDX</productCode>
          <tmpCode />
          <msg>短信发送测试</msg>
          <paramtersDTO />
          <sendTime />
        </Nsmsmt>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>

```



## 2.3.应答报文

## 2.3.1.报文格式：

| 父标签        | 标签域                   | 含义               | 备注                                |
| ------------- | ------------------------ | ------------------ | ----------------------------------- |
|               | transaction              |                    | 根节点                              |
| transaction   | header                   |                    |                                     |
| header        | version                  |                    |                                     |
|               | message                  | OSB报文控制信息    | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号           |                                     |
|               | msgRef                   | 接受方业务系统编码 |                                     |
|               | callTyp                  |                    |                                     |
|               | reserve                  | 预留               |                                     |
| header        | status                   |                    | 报文状态信息                        |
| status        | retCd                    | 返回码             |                                     |
|               | desc                     | 返回信息           |                                     |
|               | appCd                    | 错误发生系统编号   |                                     |
|               | wrapperFailDetailMessage | 错误详细信息       |                                     |
| header        | signature                | 签名               | 报文体的签名校验值                  |
| transaction   | body                     |                    |                                     |
| body          | response                 |                    |                                     |
| response      | xfaceTradeDTO            |                    |                                     |
| xfaceTradeDTO | responseDTO              |                    |                                     |
| responseDTO   | errCode                  | 错误码             | 必填                                |
|               | errInfo                  | 错误描述           |                                     |
|               | count                    | 下发条数           |                                     |
|               | msgId                    | 报文msgId         |                                      |
|               | transactionReferenceNumber | 交易流水号       |                                      |


说明：

与请求报文一样，应答报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下必须要包含response/ xfaceTradeDTO/responseDTO管理节点，这几个节点的名称，都是固定的。在responseDTO节点下的字段内容，各系统根据交易应答业务要素自己定义。



## 2.3.2.报文示例：

## 2.3.2.1.模板短信应答示例：

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000011.01</msgType>
      <msgRef>HOST20191108003035571962</msgRef>
      <callTyp>SYN</callTyp>
      <reserve />
    </message>
    <status>
      <retCd>000000</retCd>
      <desc>交易成功</desc>
      <appCd>OSB</appCd>
      <wrapperFailDetailMessage />
    </status>
    <signature />
  </header>
  <body>
    <response>
      <xfaceTradeDTO>
        <responseDTO>
          <errCode>0</errCode>
          <count>1</count>
          <msgId></msgId>
          <transactionReferenceNumber></transactionReferenceNumber>
        </responseDTO>
      </xfaceTradeDTO>
    </response>
  </body>
</transaction>
```



## 2.3.2.2普通短信应答示例：

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>SMSS0000000101</msgType>
      <msgRef>MONITOR201911081310183410010</msgRef>
      <callTyp>SYN</callTyp>
      <reserve />
    </message>
    <status>
      <retCd>0</retCd>
      <desc />
      <appCd>SMSS</appCd>
      <wrapperFailDetailMessage />
    </status>
    <signature />
  </header>
  <body>
    <response>
      <xfaceTradeDTO>
        <responseDTO>
          <errCode>0</errCode>
          <count>1</count>
          <msgId></msgId>
          <transactionReferenceNumber></transactionReferenceNumber>
        </responseDTO>
      </xfaceTradeDTO>
    </response>
  </body>
</transaction>
```



## 2.4.错误代码

| 网关错误代码 | 错误描述             | 备注              |
| ------------ | -------------------- | ----------------- |
| 0            | 发送成功             |                   |
| 3000         |                      |                   |
| 3001         | 报文要素不够         |                   |
| 3002         | 解析报文错误         |                   |
| 3003         | 唯一序号重复         |                   |
| 3004         | 报文超长             |                   |
| 3005         | 报文长度错误         |                   |
| 3006         | 渠道被禁用           |                   |
| 3007         | 错误的账号类型       |                   |
| 3008         | 渠道未配置           |                   |
| 3009         | 错误的转存取标识     |                   |
| 3010         | 错误的存储类型       |                   |
| 3011         | 报文长度错误         |                   |
| 3012         | 机构号错误           | (不足7位或者为空) |
| 3013         | 未签约               |                   |
| 3014         | 已解约               |                   |
| 3015         | 错误的模板ID         |                   |
| 3016         | 手机号和机构号不匹配 |                   |
| 3017         | 错误的post请求       |                   |
| 3018         | 错误的请求头         |                   |
| 9001         | 通信异常             | 延时3秒后重发     |
| 9002         | 数据库错误           | 延时3秒后重发     |
| 9003         | 系统繁忙             | 延时3秒后重发     |



## 3.批量文件短信发送（省联社）

## 3.1.请求地址

http://host:8080/gznx/SmsFileSend

## 3.2 .请求报文

## 3.2.1.报文格式：

 

| 父标签           | 标签域              | 含义             | 备注                                                         | 是否必填 |
| ---------------- | ------------------- | ---------------- | ------------------------------------------------------------ | -------- |
|                  | transaction         |                  | 根节点                                                       |          |
| transaction      | header              |                  |                                                              |          |
| header           | version             |                  |                                                              |          |
|                  | message             | OSB报文控制信息  | 节点下包含OSB报文控制信息，结构固定                          |          |
| message          | msgType             | 请求报文编号     |                                                              |          |
|                  | msgId               | 报文msgId        |                                                              |          |
|                  | sndDt               | 发起日期         |                                                              |          |
|                  | sndTm               | 发起时间         |                                                              |          |
|                  | callTyp             |                  |                                                              |          |
|                  | appCd               | 提供服务系统编号 |                                                              |          |
|                  | reqAppCd            | 发起服务系统编号 |                                                              |          |
|                  | reserve             | 预留             |                                                              |          |
| header           | security            |                  |                                                              |          |
| security         | loginUser           | 用户名           | OSB分配                                                      |          |
|                  | requestIp           | IP地址           | 请求OSB端的服务IP地址                                        |          |
| header           | signature           | 签名             | 报文体的签名校验值                                           |          |
| transaction      | body                |                  |                                                              |          |
| body             | request             |                  |                                                              |          |
| request          | vocationalHeader    |                  |                                                              |          |
| vocationalHeader | serviceCode         | 交易码           |                                                              |          |
|                  | tfOrigChannel       | 菜单系统         |                                                              |          |
|                  | menuCode            | 前端显示码       |                                                              |          |
|                  | tranName            | 前台名称         |                                                              |          |
|                  | origExternalTask    | 前台交易码       |                                                              |          |
|                  | tfChannel           | 系统渠道类型     |                                                              |          |
|                  | bcode               | 业务渠道类型     |                                                              |          |
|                  | externalTask        | 渠道交易码       |                                                              |          |
|                  | externalBranchCode  | 交易机构         |                                                              |          |
|                  | userId              | 交易员           |                                                              |          |
|                  | checker             | 复核员           |                                                              |          |
|                  | authorizer          | 授权员           |                                                              |          |
|                  | authCode            | 授权码           |                                                              |          |
|                  | revwCode            | 复核码           |                                                              |          |
|                  | postingDateText     | 核心系统日期     |                                                              |          |
|                  | xipDate             | 对账日期         |                                                              |          |
|                  | userReferenceNumber | 流水号           |                                                              |          |
| request          | xfaceTradeDTO       |                  |                                                              |          |
| xfaceTradeDTO    | fileSmsMT           | DTO名称          | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字） |          |
| fileSmsMT        | fileName            | 文件名称         |                                                              | 是       |
|                  | filePATH            | 文件夹路径       | 例如：/opt/smsftp/，注意路径后面必须有“/”                    | 是       |
|                  | md5                 | 文件md5值        | 文件md5值32位，用于校验文件是否上传完成                      | 是       |
|                  | reserve             | 预留             | 预留                                                         | 否       |



## 3.2.2.报文示例：


```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.001000010.01</msgType>
      <msgId>HOST2015010200000000001</msgId>
      <sndDt>20090909</sndDt>
      <sndTm>090909</sndTm>
      <callTyp>SYN</callTyp>
      <appCd>SMSS</appCd>
      <reqAppCd>HOST</reqAppCd>
      <reserve>预留</reserve>
    </message>
    <security>
      <loginUser>HOST</loginUser>
      <requestIp>127.0.0.1</requestIp>
    </security>
    <signature>RyWMXvxlhmLuOIOvGSIkpV1iRV400F1B2W0zmW9nc5qfvfNMtpyp</signature>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <serviceCode>交易码</serviceCode>
        <tfOrigChannel>菜单系统</tfOrigChannel>
        <menuCode>前端显示码</menuCode>
        <tranName>前台名称</tranName>
        <origExternalTask>前台交易码</origExternalTask>
        <tfChannel>HOST</tfChannel>
		<bcode>LCDX</bcode>
        <externalTask>渠道交易码</externalTask>
        <externalBranchCode>交易机构</externalBranchCode>
        <userId>交易员</userId>
        <checker>复核员</checker>
        <authorizer>授权员</authorizer>
        <authCode>授权码</authCode>
        <revwCode>复核码</revwCode>
        <postingDateText>核心系统日期</postingDateText>
        <xipDate>对账日期</xipDate>
        <userReferenceNumber>流水号</userReferenceNumber>
      </vocationalHeader>
      <xfaceTradeDTO>
        <fileSmsMT>
          <fileName>HOSTSMSS202006160959000.txt</fileName>
          <md5>593055438d38878cf9b7714e720a8ece</md5>
          <filePath>/opt/smsftp/</filePath>
          <reserve></reserve>
        </fileSmsMT>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>
```

## 3.3.应答报文

## 3.3.1.报文格式：

 

| 父标签        | 标签域                   | 含义               | 备注                                |
| ------------- | ------------------------ | ------------------ | ----------------------------------- |
|               | transaction              |                    | 根节点                              |
| transaction   | header                   |                    |                                     |
| header        | version                  |                    |                                     |
|               | message                  | OSB报文控制信息    | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号           |                                     |
|               | msgRef                   | 接受方业务系统编码 |                                     |
|               | callTyp                  |                    |                                     |
|               | reserve                  | 预留               |                                     |
| header        | status                   |                    | 报文状态信息                        |
| status        | retCd                    | 返回码             |                                     |
|               | desc                     | 返回信息           |                                     |
|               | appCd                    | 错误发生系统编号   |                                     |
|               | wrapperFailDetailMessage | 错误详细信息       |                                     |
| header        | signature                | 签名               | 报文体的签名校验值                  |
| transaction   | body                     |                    |                                     |
| body          | response                 |                    |                                     |
| response      | xfaceTradeDTO            |                    |                                     |
| xfaceTradeDTO | responseDTO              |                    |                                     |
| responseDTO   | errCode                  | 错误码             | 必填                                |
|               | errInfo                  | 错误描述           |                                     |
|               | fileName                 | 上传文件名         |                                     |
|               | filePATH                 | 上传文件路径       |                                     |
|               | userReferenceNumber      | 流水号            |                                      |

## 3.3.2.报文示例：

 ```
<?xml version="“1.0”" encoding="“utf-8”"?>
<transaction>
  <header>
    <version>1.0</version>
    <message>// OSB报文控制信息 
    <msgType>HOST.001000011.01</msgType>// 报文编号 
    <msgRef>HOST2015010200000000001</msgRef>// 接受方业务系统编码，核心 
    <callTyp>SYN</callTyp>
    <reserve>预留</reserve>//预留</message>
    <status>// 报文状态信息 
    <retCd>000000</retCd>// 返回码 
    <desc>交易成功</desc>// 返回信息 
    <appCd>CBS</appCd>// 错误发生系统编号 
    <wrapperFailDetailMessage></wrapperFailDetailMessage>//错误详细信息</status>
    <signature>RyWMXvxlhmLuOIOvGSIkpV1iRV400F1B2W0zmW9nc5qfvfNMNj4Kr+qRLtxx+s=</signature>
  </header>
  <body>
    <response>
      <xfaceTradeDTO>
        <responseDTO>
          <errCode>0000</errCode>
          <errInfo>0000</errInfo>
          <fileName>0000</fileName>
          <filePATH>0000</filePATH>
          <userReferenceNumber></userReferenceNumber>
        </responseDTO>
      </xfaceTradeDTO>
      <response></response>
    </response>
  </body>
</transaction>
 ```

## 3.4.文件格式

## 3.4.1.文件命名规范

①　文件名长度要求为32位

②　文件后缀为.txt

③　1～4位为发起系统代码，如：“HOST”即核心系统在短信平台系统内代码

④　5～8位为接收系统代码，即“SMSS”，表示短信平台系统

⑤　9～16位为文件生成的日期YYYYMMDD

⑥　17～25位为时间戳

⑦　如HOSTSMSS20160401105630330.txt

 

## 3.4.2.文件格式

批量文件使用UTF8编码的文本文件，内部每个字段之间使用“|”分隔，每条记录后使用“\r\n”回车换行。其中，记录编号字段要求唯一。文件中记录条数不应超过200000条。非必填项可不填，但须保留“|”分割。建议分批分文件提交，大批量文件提交可能导致通道堵塞。建议批量文件接口使用于批量产品。

首行为标题行。

| 手机号码 | 机构代码 | 产品代码 | 模板编号 | 定时发送时间 | 模板参数 |
| -------- | -------- | -------- | -------- | ------------ | -------- |
| 15874030009 | 8990000  | HOST1    | TEM0001  | 20200617152600 | {"date":"2019-01-01"} |



## 3.4.3.数据项

| 标识符            | 数据项名称   | 类型    | 最大长度 | 数据项描述                                                   | 强制/可选 |
| ----------------- | ------------ | ------- | -------- | ------------------------------------------------------------ | --------- |
| telNumber         | 手机号码     | string  | 11       | 目标手机号码13503772678                                      | M         |
| tfHomeBranch      | 机构代码     | string  | 7        | 发送手机号发送机构2990100                                    | M         |
| productCode       | 产品代码     | string  | 6        | 短信平台产品代码，系统编码+数字，1-即时短信，2-验证码短信，3-群发短信，为空则使用默认产品发送 | O         |
| templateNumber    | 模板编号     | string  | 20       | 短信平台模板编号代码                                         | M         |
| atTime            | 定时发送时间 | Date    | 14       | 大于当前时间定时发送、小于等于当前时间立即发送，为空表示立即发送如：20160323220000代表2016年3月23号，22:00:00 | O         |
| templateParameers | 模板参数     | stiring | 不定长   | 模板参数，数据格式为json格式。{"参数名":"参数"}              | O         |
| reqno             | 流水号       | string  | 11       |                                                              |          |

 

## 3.4.错误代码

| 前转网关错误代码 | 错误描述           | 备注 |
| ---------------- | ------------------ | ---- |
| 90000            | 成功加入待发送队列 |      |
| 94000            | 加入待发送队列失败 |      |
| 92001            | 无法识别的报文     |      |
| 92003            | 报文超长           |      |
| 92008            | 文件名错误         |      |
| 92009            | 文件路径错误       |      |
| 93006            | 电话号码格式错误   |      |
| 93007            | 产品错误           |      |
| 93008            | 模板错误           |      |
| 93009            | 模板参数错误       |      |
| 93010            | 机构号错误         |      |

## 4.实时短信发送（行社自建）

## 4.1.请求地址

http://host:8080/gznx/SmsMtHS

## 4.2.请求报文

## 4.2.1.报文格式：

| 父标签           | 标签域              | 含义             | 备注                                                         | 是否必填                                               |
| ---------------- | ------------------- | ---------------- | ------------------------------------------------------------ | ------------------------------------------------------ |
|                  | transaction         |                  | 根节点                                                       |                                                        |
| transaction      | header              |                  |                                                              |                                                        |
| header           | version             |                  |                                                              |                                                        |
|                  | message             | OSB报文控制信息  | 节点下包含OSB报文控制信息，结构固定                          |                                                        |
| message          | msgType             | 请求报文编号     |                                                              |                                                        |
|                  | msgId               | 报文msgId        |                                                              |                                                        |
|                  | sndDt               | 发起日期         |                                                              |                                                        |
|                  | sndTm               | 发起时间         |                                                              |                                                        |
|                  | callTyp             |                  |                                                              |                                                        |
|                  | appCd               | 提供服务系统编号 |                                                              |                                                        |
|                  | reqAppCd            | 发起服务系统编号 |                                                              |                                                        |
|                  | reserve             | 预留             |                                                              |                                                        |
| header           | security            |                  |                                                              |                                                        |
| security         | loginUser           | 用户名           | OSB分配                                                      |                                                        |
|                  | requestIp           | IP地址           | 请求OSB端的服务IP地址                                        |                                                        |
| header           | signature           | 签名             | 报文体的签名校验值                                           |                                                        |
| transaction      | body                |                  |                                                              |                                                        |
| body             | request             |                  |                                                              |                                                        |
| request          | vocationalHeader    |                  |                                                              |                                                        |
| vocationalHeader | serviceCode         | 交易码           |                                                              |                                                        |
|                  | tfOrigChannel       | 菜单系统         |                                                              |                                                        |
|                  | menuCode            | 前端显示码       |                                                              |                                                        |
|                  | tranName            | 前台名称         |                                                              |                                                        |
|                  | origExternalTask    | 前台交易码       |                                                              |                                                        |
|                  | tfChannel           | 系统渠道类型         |                                                              |                                                        |
|                  | bcode               | 业务渠道类型         |                                                              |                                                        |
|                  | externalTask        | 渠道交易码       |                                                              |                                                        |
|                  | externalBranchCode  | 交易机构         |                                                              |                                                        |
|                  | userId              | 交易员           |                                                              |                                                        |
|                  | checker             | 复核员           |                                                              |                                                        |
|                  | authorizer          | 授权员           |                                                              |                                                        |
|                  | authCode            | 授权码           |                                                              |                                                        |
|                  | revwCode            | 复核码           |                                                              |                                                        |
|                  | postingDateText     | 核心系统日期     |                                                              |                                                        |
|                  | xipDate             | 对账日期         |                                                              |                                                        |
|                  | userReferenceNumber | 流水号           |                                                              |                                                        |
| request          | xfaceTradeDTO       |                  |                                                              |                                                        |
| xfaceTradeDTO    | Nsmsmt              | DTO名称          | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字） |                                                        |
| Nsmsmt           | mobileTeleNumber    | 手机号码         | 11位手机号码（建议去除前后空格）                             | 是                                                     |
|                  | tfHomeBranch        | 机构代码         | 必填                                                         | 是                                                     |
|                  | tfPassWord          | 密码             | 必填                                                         | 是                                                     |
|                  | productCode         | 产品代码         | JKDX-监控短信，PLDX-批量短信，JSDX-即时短信，YZMDX-验证码短信          | 是                                                     |
|                  | tmpCode             | 模板编号         | 短信平台模板编号                                             | 是                             |
|                  | paramtersDTO        | 变量参数         | 变量参数                                                     | 变量参数节点                                           |
|                  | sendTime            | 发送时间         | 短信发送时间，大于当前时间定时发送、小于等于当前时间或者为空立即发送，2016年7月18日09:00:00如20160718090000                            | 否                                                     |

说明：

整个报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下需要包含一个request管理节点。

request节点下，现在必须包含两个管理节点：vocationalHeader和xfaceTradeDTO。

1、 vocationalHeader节点下的结构是固定的，对于请求方来说，里面的一些节点需要尽可能的填写，如果有些字段的值无法获取，可以不填。

2、 xfaceTradeDTO下必须要有一个管理节点（示例中是dtoname），这个管理节点的名称，应该是自己渠道内唯一的（需要注意命名规则，和普通变量的命名规则相仿，开头不应该为数字），dtoname下面的内容，是各系统定义的交易要素。

parametersDTO下为参数节点，参数在全网短信平台配置



## 4.2.2.报文示例：

## 4.2.2.1.模板短信发送示例：

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000010.01</msgType>
      <msgId>HOST20191108003035571234</msgId>
      <sndDt>20191108</sndDt>
      <sndTm>025925191</sndTm>
      <callTyp>SYN</callTyp>
      <appCd>SMSS</appCd>
      <reqAppCd>HOST</reqAppCd>
    </message>
    <security>
      <loginUser>HOST</loginUser>
      <requestIp>11.10.32.12</requestIp>
    </security>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <serviceCode>00000001</serviceCode>
        <tfChannel>HOST</tfChannel>
		<bcode>LCDX</bcode>
        <externalTask>SMSS0001</externalTask>
        <externalBranchCode>9999999</externalBranchCode>
        <userId>99999999</userId>
        <postingDateText>0</postingDateText>
        <xipDate>20191108</xipDate>
        <userReferenceNumber>HOST20191108000003035571234</userReferenceNumber>
        <trackNumber>HOST20191108000003035571234</trackNumber>
      </vocationalHeader>
      <xfaceTradeDTO>
        <Nsmsmt>
          <mobileTeleNumber>15874030009</mobileTeleNumber>
          <tfHomeBranch>8990006</tfHomeBranch>
          <tfPassWord>jk23JK</tfPassWord>
          <productCode>HOST1</productCode>
          <tmpCode>TEST001</tmpCode>
          <paramtersDTO>
            <canshu1>参数1</canshu1>
            <canshu2>参数2</canshu2>
            <canshu3>参数3</canshu3>
            <canshu4>参数4</canshu4>
          </paramtersDTO>
          <sendTime />
        </Nsmsmt>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>

```

## 4.3.应答报文

## 4.3.1.报文格式：

| 父标签        | 标签域                   | 含义               | 备注                                |
| ------------- | ------------------------ | ------------------ | ----------------------------------- |
|               | transaction              |                    | 根节点                              |
| transaction   | header                   |                    |                                     |
| header        | version                  |                    |                                     |
|               | message                  | OSB报文控制信息    | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号           |                                     |
|               | msgRef                   | 接受方业务系统编码 |                                     |
|               | callTyp                  |                    |                                     |
|               | reserve                  | 预留               |                                     |
| header        | status                   |                    | 报文状态信息                        |
| status        | retCd                    | 返回码             |                                     |
|               | desc                     | 返回信息           |                                     |
|               | appCd                    | 错误发生系统编号   |                                     |
|               | wrapperFailDetailMessage | 错误详细信息       |                                     |
| header        | signature                | 签名               | 报文体的签名校验值                  |
| transaction   | body                     |                    |                                     |
| body          | response                 |                    |                                     |
| response      | xfaceTradeDTO            |                    |                                     |
| xfaceTradeDTO | responseDTO              |                    |                                     |
| responseDTO   | errCode                  | 错误码             | 必填                                |
|               | errInfo                  | 错误描述           |                                     |
|               | count                    | 下发条数           |                                     |
|               | msgId                    | 报文msgId         |                                      |
|               | transactionReferenceNumber | 交易流水号       |                                      |

说明：

与请求报文一样，应答报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下必须要包含response/ xfaceTradeDTO/responseDTO管理节点，这几个节点的名称，都是固定的。在responseDTO节点下的字段内容，各系统根据交易应答业务要素自己定义。



## 4.3.2.报文示例：

## 4.3.2.1.模板短信应答示例：

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000011.01</msgType>
      <msgRef>HOST20191108003035571962</msgRef>
      <callTyp>SYN</callTyp>
      <reserve />
    </message>
    <status>
      <retCd>000000</retCd>
      <desc>交易成功</desc>
      <appCd>OSB</appCd>
      <wrapperFailDetailMessage />
    </status>
    <signature />
  </header>
  <body>
    <response>
      <xfaceTradeDTO>
        <responseDTO />
      </xfaceTradeDTO>
    </response>
  </body>
</transaction>
```


## 4.4.错误代码

| 网关错误代码 | 错误描述             | 备注              |
| ------------ | -------------------- | ----------------- |
| 0            | 发送成功             |                   |
| 3000         |                      |                   |
| 3001         | 报文要素不够         |                   |
| 3002         | 解析报文错误         |                   |
| 3003         | 唯一序号重复         |                   |
| 3004         | 报文超长             |                   |
| 3005         | 报文长度错误         |                   |
| 3006         | 渠道被禁用           |                   |
| 3007         | 错误的账号类型       |                   |
| 3008         | 渠道未配置           |                   |
| 3009         | 错误的转存取标识     |                   |
| 3010         | 错误的存储类型       |                   |
| 3011         | 报文长度错误         |                   |
| 3012         | 机构号错误           | (不足7位或者为空) |
| 3013         | 未签约               |                   |
| 3014         | 已解约               |                   |
| 3015         | 错误的模板ID         |                   |
| 3016         | 手机号和机构号不匹配 |                   |
| 3017         | 错误的post请求       |                   |
| 3018         | 错误的请求头         |                   |
| 9001         | 通信异常             | 延时3秒后重发     |
| 9002         | 数据库错误           | 延时3秒后重发     |
| 9003         | 系统繁忙             | 延时3秒后重发     |



## 5.批量文件短信发送（行社自建）

## 5.1.请求地址

http://host:8080/gznx/SmsFileSendHS

## 5.2 .请求报文

## 5.2.1.报文格式：

 

| 父标签           | 标签域              | 含义             | 备注                                                         | 是否必填 |
| ---------------- | ------------------- | ---------------- | ------------------------------------------------------------ | -------- |
|                  | transaction         |                  | 根节点                                                       |          |
| transaction      | header              |                  |                                                              |          |
| header           | version             |                  |                                                              |          |
|                  | message             | OSB报文控制信息  | 节点下包含OSB报文控制信息，结构固定                          |          |
| message          | msgType             | 请求报文编号     |                                                              |          |
|                  | msgId               | 报文msgId        |                                                              |          |
|                  | sndDt               | 发起日期         |                                                              |          |
|                  | sndTm               | 发起时间         |                                                              |          |
|                  | callTyp             |                  |                                                              |          |
|                  | appCd               | 提供服务系统编号 |                                                              |          |
|                  | reqAppCd            | 发起服务系统编号 |                                                              |          |
|                  | reserve             | 预留             |                                                              |          |
| header           | security            |                  |                                                              |          |
| security         | loginUser           | 用户名           | OSB分配                                                      |          |
|                  | requestIp           | IP地址           | 请求OSB端的服务IP地址                                        |          |
| header           | signature           | 签名             | 报文体的签名校验值                                           |          |
| transaction      | body                |                  |                                                              |          |
| body             | request             |                  |                                                              |          |
| request          | vocationalHeader    |                  |                                                              |          |
| vocationalHeader | serviceCode         | 交易码           |                                                              |          |
|                  | tfOrigChannel       | 菜单系统         |                                                              |          |
|                  | menuCode            | 前端显示码       |                                                              |          |
|                  | tranName            | 前台名称         |                                                              |          |
|                  | origExternalTask    | 前台交易码       |                                                              |          |
|                  | tfChannel           | 系统渠道类型     | 必填                                                         |          |
|                  | bcode               | 业务渠道类型     | 非必填，不传时默认为：WDYDX                                |          |
|                  | externalTask        | 渠道交易码       |                                                              |          |
|                  | externalBranchCode  | 交易机构         | 必填                                                         |          |
|                  | userId              | 交易员           |                                                              |          |
|                  | checker             | 复核员           |                                                              |          |
|                  | authorizer          | 授权员           |                                                              |          |
|                  | authCode            | 授权码           |                                                              |          |
|                  | revwCode            | 复核码           |                                                              |          |
|                  | postingDateText     | 核心系统日期     |                                                              |          |
|                  | xipDate             | 对账日期         |                                                              |          |
|                  | userReferenceNumber | 流水号           |                                                              |          |
| request          | xfaceTradeDTO       |                  |                                                              |          |
| xfaceTradeDTO    | fileSmsMT           | DTO名称          | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字） |          |
| fileSmsMT        | fileName            | 文件名称         |                                                              | 是       |
|                  | filePATH            | 文件夹路径       | 例如：/opt/smsftp/，注意路径后面必须有“/”                    | 是       |
|                  | md5                 | 文件md5值        | 文件md5值32位，用于校验文件是否上传完成                      | 是       |
|                  | reserve             | 预留             | 预留                                                         | 否       |
|                  | tfHomeBranch        | 交易机构         | 必填                                                         | 是       |
|                  | tfPassWord          | 密码             | 必填                                                         | 是       |



## 5.2.2.报文示例：


```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.001000010.01</msgType>
      <msgId>HOST2015010200000000001</msgId>
      <sndDt>20090909</sndDt>
      <sndTm>090909</sndTm>
      <callTyp>SYN</callTyp>
      <appCd>SMSS</appCd>
      <reqAppCd>HOST</reqAppCd>
      <reserve>预留</reserve>
    </message>
    <security>
      <loginUser>HOST</loginUser>
      <requestIp>127.0.0.1</requestIp>
    </security>
    <signature>RyWMXvxlhmLuOIOvGSIkpV1iRV400F1B2W0zmW9nc5qfvfNMtpyp</signature>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <serviceCode>交易码</serviceCode>
        <tfOrigChannel>菜单系统</tfOrigChannel>
        <menuCode>前端显示码</menuCode>
        <tranName>前台名称</tranName>
        <origExternalTask>前台交易码</origExternalTask>
        <tfChannel>HOST</tfChannel>
		<bcode>LCDX</bcode>
        <externalTask>渠道交易码</externalTask>
        <externalBranchCode>8990006</externalBranchCode>
        <userId>交易员</userId>
        <checker>复核员</checker>
        <authorizer>授权员</authorizer>
        <authCode>授权码</authCode>
        <revwCode>复核码</revwCode>
        <postingDateText>核心系统日期</postingDateText>
        <xipDate>对账日期</xipDate>
        <userReferenceNumber>流水号</userReferenceNumber>
      </vocationalHeader>
      <xfaceTradeDTO>
        <fileSmsMT>
          <tfHomeBranch>8990006</tfHomeBranch>
          <tfPassWord>jk23JK</tfPassWord>
          <fileName>HOSTSMSS202006160959000.txt</fileName>
          <md5>593055438d38878cf9b7714e720a8ece</md5>
          <filePath>/opt/smsftp/</filePath>
          <reserve></reserve>
        </fileSmsMT>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>
```

## 5.3.应答报文

## 5.3.1.报文格式：

 

| 父标签        | 标签域                   | 含义               | 备注                                |
| ------------- | ------------------------ | ------------------ | ----------------------------------- |
|               | transaction              |                    | 根节点                              |
| transaction   | header                   |                    |                                     |
| header        | version                  |                    |                                     |
|               | message                  | OSB报文控制信息    | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号           |                                     |
|               | msgRef                   | 接受方业务系统编码 |                                     |
|               | callTyp                  |                    |                                     |
|               | reserve                  | 预留               |                                     |
| header        | status                   |                    | 报文状态信息                        |
| status        | retCd                    | 返回码             |                                     |
|               | desc                     | 返回信息           |                                     |
|               | appCd                    | 错误发生系统编号   |                                     |
|               | wrapperFailDetailMessage | 错误详细信息       |                                     |
| header        | signature                | 签名               | 报文体的签名校验值                  |
| transaction   | body                     |                    |                                     |
| body          | response                 |                    |                                     |
| response      | xfaceTradeDTO            |                    |                                     |
| xfaceTradeDTO | responseDTO              |                    |                                     |
| responseDTO   | errCode                  | 错误码             | 必填                                |
|               | errInfo                  | 错误描述           |                                     |
|               | fileName                 | 上传文件名         |                                     |
|               | filePATH                 | 上传文件路径       |                                     |

## 5.3.2.报文示例：

 ```
<?xml version="“1.0”" encoding="“utf-8”"?>
<transaction>
  <header>
    <version>1.0</version>
    <message>// OSB报文控制信息 
    <msgType>HOST.001000011.01</msgType>// 报文编号 
    <msgRef>HOST2015010200000000001</msgRef>// 接受方业务系统编码，核心 
    <callTyp>SYN</callTyp>
    <reserve>预留</reserve>//预留</message>
    <status>// 报文状态信息 
    <retCd>000000</retCd>// 返回码 
    <desc>交易成功</desc>// 返回信息 
    <appCd>CBS</appCd>// 错误发生系统编号 
    <wrapperFailDetailMessage></wrapperFailDetailMessage>//错误详细信息</status>
    <signature>RyWMXvxlhmLuOIOvGSIkpV1iRV400F1B2W0zmW9nc5qfvfNMNj4Kr+qRLtxx+s=</signature>
  </header>
  <body>
    <response>
      <xfaceTradeDTO>
        <responseDTO>
          <errCode>0000</errCode>
          <errInfo>0000</errInfo>
          <fileName>0000</fileName>
          <filePATH>0000</filePATH>
        </responseDTO>
      </xfaceTradeDTO>
      <response></response>
    </response>
  </body>
</transaction>
 ```

## 5.4.文件格式

## 5.4.1.文件命名规范

①　文件名长度要求为32位

②　文件后缀为.txt

③　1～4位为发起系统代码，如：“HOST”即核心系统在短信平台系统内代码

④　5～8位为接收系统代码，即“SMSS”，表示短信平台系统

⑤　9～16位为文件生成的日期YYYYMMDD

⑥　17～25位为时间戳

⑦　如HOSTSMSS20160401105630330.txt

 

## 5.4.2.文件格式

批量文件使用UTF8编码的文本文件，内部每个字段之间使用“|”分隔，每条记录后使用“\r\n”回车换行。其中，记录编号字段要求唯一。文件中记录条数不应超过200000条。非必填项可不填，但须保留“|”分割。建议分批分文件提交，大批量文件提交可能导致通道堵塞。建议批量文件接口使用于批量产品。

首行为标题行。

| 手机号码    | 产品代码 | 模板编号 | 定时发送时间   | 模板参数              |
| ----------- | -------- | -------- | -------------- | --------------------- |
| 15874030009 | HOST1    | TEM0001  | 20200617152600 | {"date":"2019-01-01"} |



## 5.4.3.数据项

| 标识符            | 数据项名称   | 类型    | 最大长度 | 数据项描述                                                   | 强制/可选 |
| ----------------- | ------------ | ------- | -------- | ------------------------------------------------------------ | --------- |
| telNumber         | 手机号码     | string  | 11       | 目标手机号码13503772678                                      | M         |
| productCode       | 产品代码     | string  | 6        | 短信平台产品代码，系统编码+数字，1-即时短信，2-验证码短信，3-群发短信，为空则使用默认产品发送 | O         |
| templateNumber    | 模板编号     | string  | 20       | 短信平台模板编号代码                                         | M         |
| atTime            | 定时发送时间 | Date    | 14       | 大于当前时间定时发送、小于等于当前时间立即发送，为空表示立即发送如：20160323220000代表2016年3月23号，22:00:00 | O         |
| templateParameers | 模板参数     | stiring | 不定长   | 模板参数，数据格式为json格式。{"参数名":"参数"}              | O         |
| reqno             | 流水号       | string  | 11       |                                                              |          |

 

## 5.4.错误代码

| 前转网关错误代码 | 错误描述           | 备注 |
| ---------------- | ------------------ | ---- |
| 90000            | 成功加入待发送队列 |      |
| 94000            | 加入待发送队列失败 |      |
| 92001            | 无法识别的报文     |      |
| 92003            | 报文超长           |      |
| 92008            | 文件名错误         |      |
| 92009            | 文件路径错误       |      |
| 93006            | 电话号码格式错误   |      |
| 93007            | 产品错误           |      |
| 93008            | 模板错误           |      |
| 93009            | 模板参数错误       |      |
| 93010            | 机构号错误         |      |

 

## 6.批量文件短信发送（扫描）

## 6.1.请求方式

文件使用sftp方式上传至短信平台文件服务器，完成上传后需上传同名.ok文件表示文件完成上传。

例如文件HOSTSMSS20160401105630330.txt上传完成后，上传HOSTSMSS20160401105630330.ok文件。

## 6.2.文件格式

## 6.2.1.文件命名规范

①　文件名长度要求为32位

②　文件后缀为.txt

③　1～4位为发起系统代码，如：“HOST”即核心系统在短信平台系统内代码

④　5～8位为接收系统代码，即“SMSS”，表示短信平台系统

⑤　9～16位为文件生成的日期YYYYMMDD

⑥　17～25位为时间戳

⑦　如HOSTSMSS20160401105630330.txt

 

## 6.2.2.文件格式

批量文件使用UTF8编码的文本文件，内部每个字段之间使用“|”分隔，每条记录后使用“\r\n”回车换行。其中，记录编号字段要求唯一。文件中记录条数不应超过200000条。非必填项可不填，但须保留“|”分割。建议分批分文件提交，大批量文件提交可能导致通道堵塞。建议批量文件接口使用于批量产品。

首行为标题行。

| 手机号码    | 机构代码 | 产品代码 | 模板编号 | 定时发送时间   | 模板参数              |流水号                |
| ----------- | -------- | -------- | -------- | -------------- | --------------------- |--------------------- |
| 15874030009 | 8990000  | HOST1    | TEM0001  | 20200617111300 | {"date":"2019-01-01"} |HOST20191108000003035571234

 

## 6.2.3.数据项

| 标识符            | 数据项名称   | 类型    | 最大长度 | 数据项描述                                                   | 强制/可选 |
| ----------------- | ------------ | ------- | -------- | ------------------------------------------------------------ | --------- |
| telNumber         | 手机号码     | string  | 11       | 目标手机号码13503772678                                      | M         |
| tfHomeBranch      | 机构代码     | string  | 7        | 发送手机号发送机构2990100                                    | M         |
| productCode       | 产品代码     | string  | 6        | 短信平台产品代码，系统编码+数字，1-即时短信，2-验证码短信，3-群发短信，为空则使用默认产品发送 | O         |
| templateNumber    | 模板编号     | string  | 20       | 短信平台模板编号代码                                         | M         |
| atTime            | 定时发送时间 | Date    | 14       | 大于当前时间定时发送、小于等于当前时间立即发送，为空表示立即发送如：20160323220000代表2016年3月23号，22:00:00 | O         |
| templateParameers | 模板参数     | stiring | 不定长   | 模板参数，数据格式为json格式。{"参数名":"参数"}              | O         |



## 7.批量短信状态报告

通过批量短信接口发送短信请求后，T+1 -— T+4日每日跑批产生状态报告文件。

提供使用批量短信接口使用方sftp账号、密码。批量短信请求文件上传至此用户下，批量状态报告文件生成在此用户下rpt目录中，并且按日及状态(成功:success、失败:fail、未知:unknown)区分。

例如：提供sftp账号 test ，目录为 /opt/test 。使用方上传批量短信请求文件至 /opt/test 目录下。

​            批量短信请求文件名称为 HOSTSMSS202006160959000.txt 。批量短信请求时间2020年10月21日。

​            批量状态报告文件跑批时间为 2020年10月22日、2020年10月23日、2020年10月24日、2020年10月25日，对应生成文件路径为 
​                /opt/test/rpt/20201022/success/HOSTSMSS202006160959000.txt_REPORT
​                /opt/test/rpt/20201022/fail/HOSTSMSS202006160959000.txt_REPORT
​                /opt/test/rpt/20201022/unknown/HOSTSMSS202006160959000.txt_REPORT
​                /opt/test/rpt/20201023/success/HOSTSMSS202006160959000.txt_REPORT
​                /opt/test/rpt/20201023/fail/HOSTSMSS202006160959000.txt_REPORT
​                /opt/test/rpt/20201023/unknown/HOSTSMSS202006160959000.txt_REPORT
​                /opt/test/rpt/20201024/success/HOSTSMSS202006160959000.txt_REPORT
​                /opt/test/rpt/20201024/fail/HOSTSMSS202006160959000.txt_REPORT
​                /opt/test/rpt/20201024/unknown/HOSTSMSS202006160959000.txt_REPORT
​                /opt/test/rpt/20201025/success/HOSTSMSS202006160959000.txt_REPORT 。
​                /opt/test/rpt/20201025/fail/HOSTSMSS202006160959000.txt_REPORT 。
​                /opt/test/rpt/20201025/unknown/HOSTSMSS202006160959000.txt_REPORT 。

## 7.1.批量状态报告文件名称格式

非定时短信：源文件名称后缀增加"_REPORT"，如 HOSTSMSS202006160959000.txt_REPORT 。

定时短信：源文件名称后缀增加"_SCHL_REPORT"，如 HOSTSMSS202006160959000.txt_SCHL_REPORT 。

## 7.2.批量状态报告文件格式

文件内容以“&&”分割

| 手机号码    | 法人机构 | 产品代码 | 模板编号 | 短信内容 | 发送时间           | 文件名称                    | 批次号                  | 状态报告 | 发送机构 |
| ----------- | -------- | -------- | -------- | -------- | ------------------ | --------------------------- | ----------------------- | -------- | -------- |
| 15874030009 | 8990000  | HOST1    | TEM0001  | test     | 20201019:114904386 | HOSTSMSS202006160959000.txt | HOSTSMSS202006160959000 | DELIVRD  | 8990000  |

## 7.2.1示例

![image-20201021150510207](../img/HOSTSMSS20200924144500444_R.png)

## 8.OSB实时下行短信查询

        两种方式取得报文。

        1、ESB通过http请求发送至短信平台
        2、userReferenceNumber作为短信平台批次号使用

## 8.1.请求地址

http://host:8080/gznx/SmsMtQuery

## 8.2.请求报文

## 8.2.1.报文格式：

| 父标签           | 标签域                     | 含义             | 备注                                | 是否必填                  | 备注
| ---------------- | -------------------------- | ---------------- | ------------------------------------------------------------ | ---------------------------- |
|                  | transaction                |                  | 根节点                                                       |                              |
| transaction      | header                     |                  |                                                              |                              |
| header           | version                    |                  |                                                              |                              |
|                  | message                    | OSB报文控制信息  | 节点下包含OSB报文控制信息，结构固定                          |                              |
| message          | msgType                    | 请求报文编号     |                                                              |                              |
|                  | msgId                      | 报文msgId        |                                                              |                              |
|                  | sndDt                      | 发起日期         |                                                              |                              |
|                  | sndTm                      | 发起时间         |                                                              |                              |
|                  | callTyp                    |                  |                                                              |                              |
|                  | appCd                      | 提供服务系统编号 |                                                              |                              |
|                  | reqAppCd                   | 发起服务系统编号 |                                                              |                              |
|                  | reserve                    | 预留             |                                                              |                              |
| header           | security                   |                  |                                                              |                              |
| security         | loginUser                  | 用户名           | OSB分配                                                      |                              |
|                  | requestIp                  | IP地址           | 请求OSB端的服务IP地址                                        |                              |
| header           | signature                  | 签名             | 报文体的签名校验值                                           |                              |
| transaction      | body                       |                  |                                                              |                              |
| body             | request                    |                  |                                                              |                              |
| request          | vocationalHeader           |                  |                                                              |                              |
| vocationalHeader | serviceCode                | 交易码           |                                                              |                              |
|                  | tfOrigChannel              | 菜单系统         |                                                              |                              |
|                  | menuCode                   | 前端显示码       |                                                              |                              |
|                  | tranName                   | 前台名称         |                                                              |                              |
|                  | origExternalTask           | 前台交易码       |                                                              |                              |                            |
|                  | externalTask               | 渠道交易码       |                                                              |                              |
|                  | externalBranchCode         | 交易机构         |                                                              |                              |
|                  | userId                     | 交易员           |                                                              |                              |
|                  | checker                    | 复核员           |                                                              |                              |
|                  | authorizer                 | 授权员           |                                                              |                              |
|                  | authCode                   | 授权码           |                                                              |                              |
|                  | revwCode                   | 复核码           |                                                              |                              |
|                  | postingDateText            | 核心系统日期     |                                                              |                              |
|                  | xipDate                    | 对账日期         |                                                              |                              |
|                  | userReferenceNumber        | 流水号           |                                                              |                              |
| request          | xfaceTradeDTO              |                  |                                                              |                              |
| xfaceTradeDTO    | smsMT                      | DTO名称       | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字）  |                              |
| smsMT            | mobileTeleNumber           | 手机号码         | 11位手机号码（建议去除前后空格）| 是                           |
|                  | bgDate                     | 查询起始时间     | 如20210422                   | 是                            |需与结束时间保持一致
|                  | edDate                     | 查询结束时间     | 如20210423                   | 是                            |需与起始时间保持一致
|                  | prdtCode                   | 短信类型(产品代码) |可传入产品代码  空-表示全部查询  DZDX-只查询"余额x元"类型的短信（动账短信）   YZM-只查询验证码短信  | 否                      |
|                  | tfChannel                  | 渠道号           |  空-表示全部查询                              | 否                            |     
|                  | batno                      | 批次号（流水号）   |                                             | 否      
|                  | pageNo                     | 页码             | 默认为1                       | 否                               |
|                  | pageSize                   | 分页大小         | 默认为25,必须大于10           | 否               

说明：

整个报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下需要包含一个request管理节点。

request节点下，现在必须包含两个管理节点：vocationalHeader和xfaceTradeDTO。

1、 vocationalHeader节点下的结构是固定的，对于请求方来说，里面的一些节点需要尽可能的填写，如果有些字段的值无法获取，可以不填。

2、 xfaceTradeDTO下必须要有一个管理节点（示例中是dtoname），这个管理节点的名称，应该是自己渠道内唯一的（需要注意命名规则，和普通变量的命名规则相仿，开头不应该为数字），dtoname下面的内容，是各系统定义的交易要素。

## 8.2.2.报文示例：

## 8.2.2.1.下行短信查询示例

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000010.01</msgType>
      <msgId>HOST20191108003035571234</msgId>
      <sndDt>20191108</sndDt>
      <sndTm>025925191</sndTm>
      <callTyp>SYN</callTyp>
      <appCd>SMSS</appCd>
      <reqAppCd>HOST</reqAppCd>
    </message>
    <security>
      <loginUser>HOST</loginUser>
      <requestIp>11.10.32.12</requestIp>
    </security>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <serviceCode>00000001</serviceCode>
        <tfChannel>HOST</tfChannel>
        <externalTask>SMSS0001</externalTask>
        <externalBranchCode>9999999</externalBranchCode>
        <userId>99999999</userId>
        <postingDateText>0</postingDateText>
        <xipDate>20191108</xipDate>
        <userReferenceNumber>HOST20191108000003035571234</userReferenceNumber>
        <trackNumber>HOST20191108000003035571234</trackNumber>
      </vocationalHeader>
      <xfaceTradeDTO>
        <smsMT>
          <mobileTeleNumber>15657376123</mobileTeleNumber>
          <tfChannel></tfChannel>
          <prdtCode></prdtCode>
          <batno></batno>
          <bgDate>20210421</bgDate>
          <edDate>20210421</edDate>
          <cptExcept>0</cptExcept>
          <pageNo>1</pageNo>
          <pageSize>25</pageSize>
        </smsMT>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>
```

## 8.3.应答报文

## 8.3.1.报文格式：

| 父标签        | 标签域                   | 含义               | 备注                                |
| ------------- | ------------------------ | ------------------ | ----------------------------------- |
|               | transaction              |                    | 根节点                              |
| transaction   | header                   |                    |                                     |
| header        | version                  |                    |                                     |
|               | message                  | OSB报文控制信息    | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号           |                                     |
|               | msgRef                   | 接受方业务系统编码 |                                     |
|               | callTyp                  |                    |                                     |
|               | reserve                  | 预留               |                                     |
| header        | status                   |                    | 报文状态信息                        |
| status        | retCd                    | 返回码             |                                     |
|               | desc                     | 返回信息           |                                     |
|               | appCd                    | 错误发生系统编号   |                                     |
|               | wrapperFailDetailMessage | 错误详细信息       |                                     |
| header        | signature                | 签名               | 报文体的签名校验值                  |
| transaction   | body                     |                    |                                     |
| body          | response                 |                    |                                     |
| response      | xfaceTradeDTO            |                    |                                     |
| xfaceTradeDTO | responseDTO              |                    |                                     |
| responseDTO   | errCode                  | 错误码             | 必填                                |
|               | errInfo                  | 错误描述           |                                     |
|               | totalCnt                 | 数据总条数         |                                     |
|               | currentCnt               | 当前记录数           |                                     |
|               | smsMt                    |                    |                                     |
| smsMt         | data                     |                    |                                     |
| data          | CallbackTime             | 回执收取时间        |                                     |
|               | ChnlNo                   | 发送通道            |                                     |
|               | CustNo                   | 短信账号            |                                     |
|               | DsptchTime               | 回执分发时间        |                                     |
|               | DspthStatus              |                     |                                     |
|               | InChnl                   | 接入渠道            |                                     |
|               | IntfIn                   | 接入方式            |                                     |
|               | MsgCont                  | 短信内容            |                                     |
|               | MsgId                    | 短信标识            |                                     |
|               | MulExt                   | 拼包其余Msg         |                                     |
|               | Phone                    | 电话号码            |                                     |
|               | PrdtId                   | 产品编号            |                                     |
|               | Province                 | 省份                |                                     |
|               | RcvTime                  | 提交时间            |                                     |
|               | SbmtTime                 | 提交时间            |                                     |
|               | SeqNo                    | 通道流水号          |                                     |
|               | SndSts                   | 送达状态            | 1-成功 2-失败 3-其他                 |
|               | Stat                     | 状态报告            |                                     |
|               | Status                   | 发送状态            | 0-已发送 1-已完成 2-发送失败 3-路由失败 |
|               | TeleTp                   | 运营商属性          |                                     |
|               | sndTime                  | 发送完成时间        |                                     |

说明：

与请求报文一样，应答报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下必须要包含response/ xfaceTradeDTO/responseDTO管理节点，这几个节点的名称，都是固定的。在responseDTO节点下的字段内容，各系统根据交易应答业务要素自己定义。

## 8.3.2.报文示例：

## 8.3.2.1.下行短信应答示例：

```
<transaction>
    <header>
        <signature></signature>
        <version>1.0</version>
        <message>
            <msgType>HOST.000000010.01</msgType>
            <msgRef></msgRef>
            <callTyp>SYN</callTyp>
            <reserve></reserve>
        </message>
        <status>
            <retCd>0</retCd>
            <desc>成功</desc>
            <appCd>SMSS</appCd>
            <wrapperFailDetailMessage></wrapperFailDetailMessage>
        </status>
    </header>
    <body>
        <response>
            <xfaceTradeDTO>
                <responseDTO>
                    <errCode>0</errCode>
                    <errInfo>成功</errInfo>
                    <totalCnt>2</totalCnt>
                    <currentCnt>2</currentCnt>
                    <smsMt>
                        <data>
                            <MsgId>20210421005383510101</MsgId>
                            <Phone>15657376123</Phone>
                            <MsgCont>【蒲公英平台】2021-04-21 17:04接收提交[ 2] 条 .(all-所有)</MsgCont>
                            <RcvTime>20210421:170701874</RcvTime>
                            <PrdtId>C000001</PrdtId>
                            <ChnlNo>C0040</ChnlNo>
                            <IntfIn>myuan</IntfIn>
                            <MulExt></MulExt>
                            <SeqNo></SeqNo>
                            <Stat></Stat>
                            <CallbackTime></CallbackTime>
                            <DsptchTime></DsptchTime>
                            <sndTime></sndTime>
                            <SndSts>3</SndSts>
                            <DspthStatus></DspthStatus>
                            <SbmtTime></SbmtTime>
                            <Status>0</Status>
                            <CustNo>8990010</CustNo>
                            <TeleTp>2</TeleTp>
                            <Province>571</Province>
                            <InChnl>TEST</InChnl>
                        </data>
                        <data>
                            <MsgId>20210421005383530101</MsgId>
                            <Phone>15657376123</Phone>
                            <MsgCont>【蒲公英平台】2021-04-21 17:07接收提交[ 2] 条 .(all-所有)</MsgCont>
                            <RcvTime>20210421:171001207</RcvTime>
                            <PrdtId>C000001</PrdtId>
                            <ChnlNo>C0040</ChnlNo>
                            <IntfIn>myuan</IntfIn>
                            <MulExt></MulExt>
                            <SeqNo></SeqNo>
                            <Stat></Stat>
                            <CallbackTime></CallbackTime>
                            <DsptchTime></DsptchTime>
                            <sndTime></sndTime>
                            <SndSts>3</SndSts>
                            <DspthStatus></DspthStatus>
                            <SbmtTime></SbmtTime>
                            <Status>0</Status>
                            <CustNo>8990010</CustNo>
                            <TeleTp>2</TeleTp>
                            <Province>571</Province>
                            <InChnl>TEST</InChnl>
                        </data>
                    </smsMt>
                </responseDTO>
            </xfaceTradeDTO>
        </response>
    </body>
</transaction>
```
## 8.4.错误代码

| 网关错误代码 | 错误描述             | 备注              |
| ------------ | -------------------- | ----------------- |
| 0            | 查询成功             |                   |
| 3000         |                      |                   |
| 3002         | 解析报文错误         |                   |
| 3004         | 报文超长             |                   |
| 3005         | 报文长度错误         |                   |
| 3017         | 错误的post请求       |                   |
| 3018         | 错误的请求头         |                   |
| 9001         | 通信异常             | 延时3秒后重发     |
| 9002         | 数据库错误           | 延时3秒后重发     |
| 9003         | 系统繁忙             | 延时3秒后重发     |

## 9.OSB实时上行短信查询

      两种方式取得报文。

      1、ESB通过http请求发送至短信平台
      2、userReferenceNumber作为短信平台批次号使用

## 9.1.请求地址

http://host:8080/gznx/SmsMoQuery

## 9.2.请求报文

## 9.2.1.报文格式：

| 父标签           | 标签域                     | 含义             | 备注                                                         | 是否必填                     |
| ---------------- | -------------------------- | ---------------- | ------------------------------------------------------------ | ---------------------------- |
|                  | transaction                |                  | 根节点                                                       |                              |
| transaction      | header                     |                  |                                                              |                              |
| header           | version                    |                  |                                                              |                              |
|                  | message                    | OSB报文控制信息  | 节点下包含OSB报文控制信息，结构固定                          |                              |
| message          | msgType                    | 请求报文编号     |                                                              |                              |
|                  | msgId                      | 报文msgId        |                                                              |                              |
|                  | sndDt                      | 发起日期         |                                                              |                              |
|                  | sndTm                      | 发起时间         |                                                              |                              |
|                  | callTyp                    |                  |                                                              |                              |
|                  | appCd                      | 提供服务系统编号 |                                                              |                              |
|                  | reqAppCd                   | 发起服务系统编号 |                                                              |                              |
|                  | reserve                    | 预留             |                                                              |                              |
| header           | security                   |                  |                                                              |                              |
| security         | loginUser                  | 用户名           | OSB分配                                                      |                              |
|                  | requestIp                  | IP地址           | 请求OSB端的服务IP地址                                        |                              |
| header           | signature                  | 签名             | 报文体的签名校验值                                           |                              |
| transaction      | body                       |                  |                                                              |                              |
| body             | request                    |                  |                                                              |                              |
| request          | vocationalHeader           |                  |                                                              |                              |
| vocationalHeader | serviceCode                | 交易码           |                                                              |                              |
|                  | tfOrigChannel              | 菜单系统         |                                                              |                              |
|                  | menuCode                   | 前端显示码       |                                                              |                              |
|                  | tranName                   | 前台名称         |                                                              |                              |
|                  | origExternalTask           | 前台交易码       |                                                              |                              |
|                  | tfChannel                  | 渠道类型         |                                                              |                              |
|                  | externalTask               | 渠道交易码       |                                                              |                              |
|                  | externalBranchCode         | 交易机构         |                                                              |                              |
|                  | userId                     | 交易员           |                                                              |                              |
|                  | checker                    | 复核员           |                                                              |                              |
|                  | authorizer                 | 授权员           |                                                              |                              |
|                  | authCode                   | 授权码           |                                                              |                              |
|                  | revwCode                   | 复核码           |                                                              |                              |
|                  | postingDateText            | 核心系统日期     |                                                              |                              |
|                  | xipDate                    | 对账日期         |                                                              |                              |
|                  | userReferenceNumber        | 流水号           |                                                              |                              |
| request          | xfaceTradeDTO              |                  |                                                              |                              |
| xfaceTradeDTO    | smsMO                      | DTO名称          | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字） |                              |
| smsMO            | mobileTeleNumber           | 手机号码         | 11位手机号码（建议去除前后空格）                             | 是                           |
|                  | bgDate                     | 查询起始时间     | 如20210422                            | 是                           |
|                  | edDate                     | 查询结束时间     | 如20210423                              | 是                           |
|                  | pageNo                     | 页码            | 默认为1 | 否                           |
|                  | pageSize                   | 分页大小         | 默认为25,必须大于10  | 否                           |

说明：

整个报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下需要包含一个request管理节点。

request节点下，现在必须包含两个管理节点：vocationalHeader和xfaceTradeDTO。

1、 vocationalHeader节点下的结构是固定的，对于请求方来说，里面的一些节点需要尽可能的填写，如果有些字段的值无法获取，可以不填。

2、 xfaceTradeDTO下必须要有一个管理节点（示例中是dtoname），这个管理节点的名称，应该是自己渠道内唯一的（需要注意命名规则，和普通变量的命名规则相仿，开头不应该为数字），dtoname下面的内容，是各系统定义的交易要素。

## 9.2.2.报文示例：

## 9.2.2.1.上行短信查询示例

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000010.01</msgType>
      <msgId>HOST20191108003035571234</msgId>
      <sndDt>20191108</sndDt>
      <sndTm>025925191</sndTm>
      <callTyp>SYN</callTyp>
      <appCd>SMSS</appCd>
      <reqAppCd>HOST</reqAppCd>
    </message>
    <security>
      <loginUser>HOST</loginUser>
      <requestIp>11.10.32.12</requestIp>
    </security>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <serviceCode>00000001</serviceCode>
        <tfChannel>HOST</tfChannel>
        <externalTask>SMSS0001</externalTask>
        <externalBranchCode>9999999</externalBranchCode>
        <userId>99999999</userId>
        <postingDateText>0</postingDateText>
        <xipDate>20191108</xipDate>
        <userReferenceNumber>HOST20191108000003035571234</userReferenceNumber>
        <trackNumber>HOST20191108000003035571234</trackNumber>
      </vocationalHeader>
      <xfaceTradeDTO>
        <smsMO>
          <mobileTeleNumber>18019407816</mobileTeleNumber>
          <bgDate>20210406</bgDate>
          <edDate>20210422</edDate>
          <pageNo>1</pageNo>
          <pageSize>25</pageSize>
        </smsMO>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>
```

## 9.3.应答报文

## 9.3.1.报文格式：

| 父标签        | 标签域                   | 含义               | 备注                                |
| ------------- | ------------------------ | ------------------ | ----------------------------------- |
|               | transaction              |                    | 根节点                              |
| transaction   | header                   |                    |                                     |
| header        | version                  |                    |                                     |
|               | message                  | OSB报文控制信息    | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号           |                                     |
|               | msgRef                   | 接受方业务系统编码 |                                     |
|               | callTyp                  |                    |                                     |
|               | reserve                  | 预留               |                                     |
| header        | status                   |                    | 报文状态信息                        |
| status        | retCd                    | 返回码             |                                     |
|               | desc                     | 返回信息           |                                     |
|               | appCd                    | 错误发生系统编号   |                                     |
|               | wrapperFailDetailMessage | 错误详细信息       |                                     |
| header        | signature                | 签名               | 报文体的签名校验值                  |
| transaction   | body                     |                    |                                     |
| body          | response                 |                    |                                     |
| response      | xfaceTradeDTO            |                    |                                     |
| xfaceTradeDTO | responseDTO              |                    |                                     |
| responseDTO   | errCode                  | 错误码             | 必填                                |
|               | errInfo                  | 错误描述           |                                     |
|               | totalCnt                  | 数据总条数         |                                     |
                | currentCnt               | 当前记录数             |                                     |
|               | smsMo                    |                    |                                     |
| smsMo         | data                     |                    |                                     |
| data          | MsgId                    | 短信标识            |                                     |
|               | InsDate                  |  插入日期           |                                     |
|               | CustNo                   | 短信账号            |                                     |
|               | ServiceNo                | 原始上行服务号      |                                     |
|               | Reply                    | 回复内容            |                                     |
|               | SeqNo                    | 通道序号            |                                     |
|               | Phone                    | 电话号码            |                                     |
|               | PrdtId                   | 产品编号            |                                     |
|               | RcvTime                  | 回复时间            |                                     |
|               | SndTime                  | 发送时间            |                                     |
|               | SndTimes                 | 分发次数            |                                     |
|               | Status                   |  状态               | 0-未完成分发  1-已分发 2-分发失败 3-客户自行取得
|               | Remark                   | 备注                |                                     |
|               | MdsServNo                |  上行服务号（推送）  |                                     |

说明：

与请求报文一样，应答报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下必须要包含response/ xfaceTradeDTO/responseDTO管理节点，这几个节点的名称，都是固定的。在responseDTO节点下的字段内容，各系统根据交易应答业务要素自己定义。

## 9.3.2.报文示例：

## 9.3.2.1.上行短信应答示例：

```
<transaction>
    <header>
        <signature></signature>
        <version>1.0</version>
        <message>
            <msgType>HOST.000000010.01</msgType>
            <msgRef></msgRef>
            <callTyp>SYN</callTyp>
            <reserve></reserve>
        </message>
        <status>
            <retCd>0</retCd>
            <desc>成功</desc>
            <appCd>SMSS</appCd>
            <wrapperFailDetailMessage></wrapperFailDetailMessage>
        </status>
    </header>
    <body>
        <response>
            <xfaceTradeDTO>
                <responseDTO>
                    <errCode>0</errCode>
                    <errInfo>成功</errInfo>
                    <totalCnt>2</totalCnt>
                    <currentCnt>2</currentCnt>
                    <smsMo>
                        <data>
                            <MsgId>20210420000006090001</MsgId>
                            <InsDate>2021-04-20</InsDate>
                            <CustNo>*</CustNo>
                            <ServiceNo>2515</ServiceNo>
                            <Reply>测试测试01</Reply>
                            <SeqNo>0420290420000007007785</SeqNo>
                            <Phone>18019407816</Phone>
                            <PrdtId></PrdtId>
                            <RcvTime>20210420:151349464</RcvTime>
                            <SndTime></SndTime>
                            <SndTimes>0</SndTimes>
                            <Status>0</Status>
                            <Remark></Remark>
                            <MdsServNo></MdsServNo>
                        </data>
                        <data>
                            <MsgId>20210420000006010001</MsgId>
                            <InsDate>2021-04-20</InsDate>
                            <CustNo>*</CustNo>
                            <ServiceNo>2515</ServiceNo>
                            <Reply>测试测试01</Reply>
                            <SeqNo>0420290420000007007785</SeqNo>
                            <Phone>18019407816</Phone>
                            <PrdtId></PrdtId>
                            <RcvTime>20210420:151349461</RcvTime>
                            <SndTime></SndTime>
                            <SndTimes>0</SndTimes>
                            <Status>0</Status>
                            <Remark></Remark>
                            <MdsServNo></MdsServNo>
                        </data>
                    </smsMo>
                </responseDTO>
            </xfaceTradeDTO>
        </response>
    </body>
</transaction>
```
## 9.4.错误代码

| 网关错误代码 | 错误描述             | 备注              |
| ------------ | -------------------- | ----------------- |
| 0            | 查询成功             |                   |
| 3000         |                      |                   |
| 3002         | 解析报文错误         |                   |
| 3004         | 报文超长             |                   |
| 3005         | 报文长度错误         |                   |
| 3017         | 错误的post请求       |                   |
| 3018         | 错误的请求头         |                   |
| 9001         | 通信异常             | 延时3秒后重发     |
| 9002         | 数据库错误           | 延时3秒后重发     |
| 9003         | 系统繁忙             | 延时3秒后重发     |


## 10.OSB重发短信发送

## 10.1.请求地址

http://host:8080/gznx/SmsResend

## 10.2.请求报文

## 10.2.1.报文格式：

| 父标签           | 标签域              | 含义             | 备注                                                         | 是否必填                                               |
| ---------------- | ------------------- | ---------------- | ------------------------------------------------------------ | ------------------------------------------------------ |
|                  | transaction         |                  | 根节点                                                       |                                                        |
| transaction      | header              |                  |                                                              |                                                        |
| header           | version             |                  |                                                              |                                                        |
|                  | message             | OSB报文控制信息  | 节点下包含OSB报文控制信息，结构固定                          |                                                        |
| message          | msgType             | 请求报文编号     |                                                              |                                                        |
|                  | msgId               | 报文msgId        |                                                              |                                                        |
|                  | sndDt               | 发起日期         |                                                              |                                                        |
|                  | sndTm               | 发起时间         |                                                              |                                                        |
|                  | callTyp             |                  |                                                              |                                                        |
|                  | appCd               | 提供服务系统编号 |                                                              |                                                        |
|                  | reqAppCd            | 发起服务系统编号 |                                                              |                                                        |
|                  | reserve             | 预留             |                                                              |                                                        |
| header           | security            |                  |                                                              |                                                        |
| security         | loginUser           | 用户名           | OSB分配                                                      |                                                        |
|                  | requestIp           | IP地址           | 请求OSB端的服务IP地址                                        |                                                        |
| header           | signature           | 签名             | 报文体的签名校验值                                           |                                                        |
| transaction      | body                |                  |                                                              |                                                        |
| body             | request             |                  |                                                              |                                                        |
| request          | vocationalHeader    |                  |                                                              |                                                        |
| vocationalHeader | serviceCode         | 交易码           |                                                              |                                                        |
|                  | tfOrigChannel       | 菜单系统         |                                                              |                                                        |
|                  | menuCode            | 前端显示码       |                                                              |                                                        |
|                  | tranName            | 前台名称         |                                                              |                                                        |
|                  | origExternalTask    | 前台交易码       |                                                              |                                                        |
|                  | tfChannel           | 渠道类型         |                                                              |                                                        |
|                  | externalTask        | 渠道交易码       |                                                              |                                                        |
|                  | externalBranchCode  | 交易机构         |                                                              |                                                        |
|                  | userId              | 交易员           |                                                              |                                                        |
|                  | checker             | 复核员           |                                                              |                                                        |
|                  | authorizer          | 授权员           |                                                              |                                                        |
|                  | authCode            | 授权码           |                                                              |                                                        |
|                  | revwCode            | 复核码           |                                                              |                                                        |
|                  | postingDateText     | 核心系统日期     |                                                              |                                                        |
|                  | xipDate             | 对账日期         |                                                              |                                                        |
|                  | userReferenceNumber | 流水号           |                                                              |                                                        |
| request          | xfaceTradeDTO       |                  |                                                              |                                                        |
| xfaceTradeDTO    | Nsmsmt              | DTO名称          |  |                                                        |
| Nsmsmt           | msgid               | 下行短信标识      | 从下行短信查询接口获取的，需要重发的那条短信的下行短信标识。 如：20211012000000940202                                      | 是      
|                  | Content             |  短信内容         | 从下行短信查询接口获取的，需要重发的那条短信的短信内容。   （用于校验，校验不通过，返回错误）                               |是

说明：

整个报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下需要包含一个request管理节点。

request节点下，现在必须包含两个管理节点：vocationalHeader和xfaceTradeDTO。

1、 vocationalHeader节点下的结构是固定的，对于请求方来说，里面的一些节点需要尽可能的填写，如果有些字段的值无法获取，可以不填。

2、 xfaceTradeDTO下为固定的管理节点Nsmsmt。


## 10.2.2.报文示例：

## 10.2.2.1.重发短信发送示例：

```
<transaction>
  <header>
    <version>1.0</version>
    <message>
      <msgType>HOST.000000010.01</msgType>
      <msgId>HOST20211118003035571234</msgId>
      <sndDt>20211118</sndDt>
      <sndTm>092300000</sndTm>
      <callTyp>SYN</callTyp>
      <appCd>CSIP</appCd>
      <reqAppCd>CSIP</reqAppCd>
    </message>
    <security>
      <loginUser>CSIP</loginUser>
      <requestIp>11.10.32.12</requestIp>
    </security>
  </header>
  <body>
    <request>
      <vocationalHeader>
        <serviceCode>00000001</serviceCode>
        <tfChannel>CSIP</tfChannel>
        <externalTask>SMSS0001</externalTask>
        <externalBranchCode>9999999</externalBranchCode>
        <userId>99999999</userId>
        <postingDateText>0</postingDateText>
        <xipDate>20211118</xipDate>
        <userReferenceNumber>HOST20211118003035571234</userReferenceNumber>
        <trackNumber>HOST20211118003035571234</trackNumber>
      </vocationalHeader>
      <xfaceTradeDTO>
        <Nsmsmt>
          <msgid>20211123001698350101</msgid>
          <Content>【贵州农信】重发短信测试</Content>
        </Nsmsmt>
      </xfaceTradeDTO>
    </request>
  </body>
</transaction>

```

## 10.3.应答报文

## 10.3.1.报文格式：

| 父标签        | 标签域                   | 含义               | 备注                                |
| ------------- | ------------------------ | ------------------ | ----------------------------------- |
|               | transaction              |                    | 根节点                              |
| transaction   | header                   |                    |                                     |
| header        | version                  |                    |                                     |
|               | message                  | OSB报文控制信息    | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号           |                                     |
|               | msgRef                   | 接受方业务系统编码 |                                     |
|               | callTyp                  |                    |                                     |
|               | reserve                  | 预留               |                                     |
| header        | status                   |                    | 报文状态信息                        |
| status        | retCd                    | 返回码             |                                     |
|               | desc                     | 返回信息           |                                     |
|               | appCd                    | 错误发生系统编号   |                                     |
|               | wrapperFailDetailMessage | 错误详细信息       |                                     |
| header        | signature                | 签名               | 报文体的签名校验值                  |
| transaction   | body                     |                    |                                     |
| body          | response                 |                    |                                     |
| response      | xfaceTradeDTO            |                    |                                     |
| xfaceTradeDTO | responseDTO              |                    |                                     |
| responseDTO   | errCode                  | 错误码             | 必填                                |
|               | errInfo                  | 错误描述           |                                     |
|               | retTime                  | 到达时间           | 重发短信提交时间                     |
|               | resndMsgId               | 重发的短信标识     | 与原短信标识不同，可在下行短信查询中查到 |
|               | transactionReferenceNumber | 接口流水号       | 与报文msgId相同                     |

说明：

与请求报文一样，应答报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下必须要包含response/ xfaceTradeDTO/responseDTO管理节点，这几个节点的名称，都是固定的。在responseDTO节点下的字段内容，各系统根据交易应答业务要素自己定义。



## 10.3.2.报文示例：

## 10.3.2.1重发短信应答示例：

```
<?xml version="1.0" encoding="UTF-8"?>
<transaction>
    <header>
        <signature></signature>
        <version>1.0</version>
        <message>
            <msgType>HOST.000000010.01</msgType>
            <msgRef>HOST20211118003035571234</msgRef>
            <callTyp>SYN</callTyp>
            <reserve></reserve>
        </message>
        <status>
            <retCd>0</retCd>
            <desc>成功</desc>
            <appCd>CSIP</appCd>
            <wrapperFailDetailMessage></wrapperFailDetailMessage>
        </status>
    </header>
    <body>
        <response>
            <xfaceTradeDTO>
                <responseDTO>
                    <errCode>0</errCode>
                    <errInfo>成功</errInfo>
                    <retTime>20211123140337</retTime>
                    <resndMsgId>20211123001698380101</resndMsgId>
                    <transactionReferenceNumber>20211123001698350101</transactionReferenceNumber>
                </responseDTO>
            </xfaceTradeDTO>
        </response>
    </body>
</transaction>
```

## 10.4. retCd错误代码

| 网关错误代码（retCd） | 错误描述（desc）             | 备注              |
| ------------ | -------------------- | ----------------- |
| 0            | 成功                 |                   |
| 3000         | 其他错误             | 具体错误需要看errCode和errInfo |
| 3001         | 报文要素不够         |                   |
| 3002         | 解析报文错误         |                   |
| 3003         | 唯一序号重复         |                   |
| 3004         | 报文超长             |                   |
| 3005         | 报文长度错误         |                   |
| 3006         | 渠道被禁用           |                   |
| 3007         | 错误的账号类型       |                   |
| 3008         | 渠道未配置           |                   |
| 3009         | 错误的转存取标识     |                   |
| 3010         | 错误的存储类型       |                   |
| 3011         | 报文长度错误         |                   |
| 3012         | 机构号错误           | (不足7位或者为空) |
| 3013         | 未签约               |                   |
| 3014         | 已解约               |                   |
| 3015         | 错误的模板ID         |                   |
| 3016         | 手机号和机构号不匹配 |                   |
| 3017         | 错误的post请求       |                   |
| 3018         | 错误的请求头         |                   |
| 9001         | 通信异常             | 延时3秒后重发     |
| 9002         | 数据库错误           | 延时3秒后重发     |
| 9003         | 系统繁忙             | 延时3秒后重发     |
| 3019         | 已重发3次            |                  |
| 3020         | 短信内容校验失败     |                  |
