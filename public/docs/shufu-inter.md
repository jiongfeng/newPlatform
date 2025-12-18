# 三要素接口协议

## 1.三要素验证

           两种方式取得报文。
    
           1、ESB通过http请求发送至手机号码数据验真平台

## 1.1.请求地址

http://host:8080/tev/TriCheck.php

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
| xfaceTradeDTO    | phtest                     | DTO名称          | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字） |                              |
| phtest           | sendTelNo                  | 手机号码         | 11位手机号码（建议去除前后空格）                             | 是                           |
|                  | idNoHash                   | 证件号码       |                                                              | 是                           |
|                  | nameHash                   | 用户姓名             |                                                              | 是                           |
|                  | tfHomeBranch               | 机构代码         |                                            | 是                           |
|                  | tfChannel                  | 渠道代码         | 系统编码（如：核心为：host）-需与银信通平台联系配置                               | 是                           |

说明：

整个报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下需要包含一个request管理节点。

request节点下，现在必须包含两个管理节点：vocationalHeader和xfaceTradeDTO。

1、 vocationalHeader节点下的结构是固定的，对于请求方来说，里面的一些节点需要尽可能的填写，如果有些字段的值无法获取，可以不填。

2、 xfaceTradeDTO下必须要有一个管理节点（示例中是phtest），这个管理节点的名称，应该是自己渠道内唯一的（需要注意命名规则，和普通变量的命名规则相仿，开头不应该为数字），phtest下面的内容，是各系统定义的交易要素。

## 1.2.2.报文示例：

## 1.2.2.1.三要素验证示例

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
        <phtest>
          <sendTelNo>15874030017</sendTelNo>
          <idNoHash>220581198812220199</idNoHash>
          <nameHash>周凯文</nameHash>
          <tfHomeBranch>8990006</tfHomeBranch>
          <tfChannel>HOST</tfChannel>
        </phtest>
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
| responseDTO   | code                     | 返回码             | （见返回码对照表）                                |
|               | msg                      | 返回码说明          |       返回码说明：
| responseDTO   | data                                                                    （见返回码对照表）                              |
| data          | checkResult              | 结果                |    联通、电信、移动返回：00: 手机号、证件号、姓名均一致 01: 手机号一致，证件号和姓名不一致  02: 手机号和证件号一致，姓名不一致 03: 手机号和姓名一致，证件号不一致                          |
|               | operator                 | 运营商标识           |  1、中国电信 2、中国联通 3、中国移动                      |

说明：

与请求报文一样，应答报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下必须要包含response/ xfaceTradeDTO/responseDTO管理节点，这几个节点的名称，都是固定的。在responseDTO节点下的字段内容，各系统根据交易应答业务要素自己定义。

## 1.3.2.报文示例：

## 1.3.2.1.三要素验证应答示例：

```
<?xml version="1.0" encoding="UTF-8"?>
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
            <retCd>90000</retCd>
            <desc>交易成功</desc>
            <appCd>SMSS</appCd>
            <wrapperFailDetailMessage></wrapperFailDetailMessage>
        </status>
    </header>
    <body>
        <response>
            <xfaceTradeDTO>
                <responseDTO>
                    <code>00</code>
                    <msg>查询成功</msg>
                    <data>
                        <checkResult>00</checkResult>
                        <operator>3</operator>
                    </data>
                </responseDTO>
            </xfaceTradeDTO>
        </response>
    </body>
</transaction>
```


## 1.4.错误代码

| 网关错误代码 | 错误描述             | 备注              |
| ------------ | -------------------- | ----------------- |
| 00            | 查询成功             |                   |
| 3000         |                      |                   |
| 3001         | 报文要素不够         |                   |
| 3002         | 解析报文错误         |                   |
| 3003         | 唯一序号重复         |                   |
| 3004         | 报文超长             |                   |
| 3005         | 报文长度错误         |                   |


## 2.手机号码状态验证

           两种方式取得报文。
    
           1、ESB通过http请求发送至手机号码数据验真平台

## 2.1.请求地址

http://host:8080/tev/StatCheck.php

## 2.2.请求报文

## 2.2.1.报文格式：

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
| xfaceTradeDTO    | phtest                     | DTO名称          | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字） |                              |
| phtest           | sendTelNo                  | 手机号码         | 11位手机号码（建议去除前后空格）                             | 是                           |
|                  | tfHomeBranch               | 机构代码         |                                            | 是                           |
|                  | tfChannel                  | 渠道代码         | 系统编码（如：核心为：host）-需与银信通平台联系配置                               | 是                           |

说明：

整个报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下需要包含一个request管理节点。

request节点下，现在必须包含两个管理节点：vocationalHeader和xfaceTradeDTO。

1、 vocationalHeader节点下的结构是固定的，对于请求方来说，里面的一些节点需要尽可能的填写，如果有些字段的值无法获取，可以不填。

2、 xfaceTradeDTO下必须要有一个管理节点（示例中是phtest），这个管理节点的名称，应该是自己渠道内唯一的（需要注意命名规则，和普通变量的命名规则相仿，开头不应该为数字），phtest下面的内容，是各系统定义的交易要素。

## 2.2.2.报文示例：

## 2.2.2.1.手机号码状态验证示例

```
<?xml version="1.0" encoding="utf-8"?>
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
        <phtest>
          <sendTelNo>13456331292</sendTelNo>
          <tfHomeBranch>8990006</tfHomeBranch>
          <tfChannel>HOST</tfChannel>
        </phtest>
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
|               | message                  | OSB报文控制信息     | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号            |                                     |
|               | msgRef                   | 接受方业务系统编码  |                                     |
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
| responseDTO   | code                     | 返回码             | （见返回码对照表）                                |
|               | msg                      | 返回码说明         |       返回码说明：
|               | serialNumber             | 交易订单号         |       每次查询都会产生一个交易订单号：
| responseDTO   | data                     |
| data          | result                   | 返回状态           |    1、正常在用 2、销户 3、停机 4、未启用                       |
|               | message                  | 返回状态的描述      |  1、正常在用 2、销户 3、停机 4、未启用                       |
|               | isTrans                  | 是否携号转网        |  0：否,1：是                    |
|               | orignOpe                 | 号段所属运营商      | 1:移动，2：联通，3：电信                   |
|               | realOpe                  | 号段实际所属运营商    | 1:移动，2：联通，3：电信                   |

说明：

与请求报文一样，应答报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下必须要包含response/ xfaceTradeDTO/responseDTO管理节点，这几个节点的名称，都是固定的。在responseDTO节点下的字段内容，各系统根据交易应答业务要素自己定义。

## 2.3.2.报文示例：

## 2.3.2.1.手机号码状态验证应答示例：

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
            <retCd>90000</retCd>
            <desc>交易成功</desc>
            <appCd>SMSS</appCd>
            <wrapperFailDetailMessage></wrapperFailDetailMessage>
        </status>
    </header>
    <body>
        <response>
            <xfaceTradeDTO>
                <responseDTO>
                    <code>100</code>
                    <msg>提交成功</msg>
                    <serialNumber>20210225103413100141</serialNumber>
                    <data>
                        <result>1</result>
                        <message>正常在用</message>
                        <isTrans>1</isTrans>
                        <orignOpe>2</orignOpe>
                        <realOpe>1</realOpe>
                    </data>
                </responseDTO>
            </xfaceTradeDTO>
        </response>
    </body>
</transaction>
```


## 2.4.错误代码

| 网关错误代码 | 错误描述             | 备注              |
| ------------ | -------------------- | ----------------- |
| 00            | 查询成功             |                   |
| 3000         |                      |                   |
| 3001         | 报文要素不够         |                   |
| 3002         | 解析报文错误         |                   |
| 3003         | 唯一序号重复         |                   |
| 3004         | 报文超长             |                   |
| 3005         | 报文长度错误         |                   |

## 3.手机号码二次卡验证

           两种方式取得报文。
    
           1、ESB通过http请求发送至手机号码数据验真平台

## 3.1.请求地址

http://host:8080/tev/Mobile2ndCheck.php

## 3.2.请求报文

## 3.2.1.报文格式：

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
| xfaceTradeDTO    | phtest                     | DTO名称          | 管理节点的名称，必须是自己渠道内唯一的（命名规则和普通变量的命名规则相仿，开头不应该为数字） |                              |
| phtest           | sendTelNo                  | 手机号码         | 11位手机号码（建议去除前后空格）                             | 是                           |
|                  | dateTime                   | 日期         | 例20181009                             | 是                           |
|                  | tfHomeBranch               | 机构代码         |                                            | 是                           |
|                  | tfChannel                  | 渠道代码         | 系统编码（如：核心为：host）-需与银信通平台联系配置                               | 是                           |

说明：

整个报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下需要包含一个request管理节点。

request节点下，现在必须包含两个管理节点：vocationalHeader和xfaceTradeDTO。

1、 vocationalHeader节点下的结构是固定的，对于请求方来说，里面的一些节点需要尽可能的填写，如果有些字段的值无法获取，可以不填。

2、 xfaceTradeDTO下必须要有一个管理节点（示例中是phtest），这个管理节点的名称，应该是自己渠道内唯一的（需要注意命名规则，和普通变量的命名规则相仿，开头不应该为数字），phtest下面的内容，是各系统定义的交易要素。

## 2.2.2.报文示例：

## 2.2.2.1.手机号码二次卡验证示例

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
        <phtest>
          <sendTelNo>13412121218</sendTelNo>
          <dateTime>20210301</dateTime>
          <tfHomeBranch>8990006</tfHomeBranch>
          <tfChannel>HOST</tfChannel>
        </phtest>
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
|               | message                  | OSB报文控制信息     | 节点下包含OSB报文控制信息，结构固定 |
| message       | msgType                  | 报文编号            |                                     |
|               | msgRef                   | 接受方业务系统编码  |                                     |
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
| responseDTO   | code                     | 返回码             | （见返回码对照表）                                |
|               | msg                      | 返回码说明         |       返回码说明：
|               | serialNumber             | 交易订单号         |       每次查询都会产生一个交易订单号：
| responseDTO   | data                     |
| data          | result                   | 返回状态           |   0：用户入网日期大于输入日期1：用户入网日期小于或等于输入日期2：电信无用户入网日期                       |
|               | message                  | 返回状态的描述      |  0：用户入网日期大于输入日期1：用户入网日期小于或等于输入日期 2：电信无用户入网日期                      |
|               | isTrans                  | 是否携号转网        |  0：否,1：是                    |
|               | orignOpe                 | 号段所属运营商      | 1:移动，2：联通，3：电信                   |
|               | realOpe                  | 号段实际所属运营商    | 1:移动，2：联通，3：电信                   |

说明：

与请求报文一样，应答报文的根节点是transaction，在此节点下，必须包含header和body两个管理节点，其中body下必须要包含response/ xfaceTradeDTO/responseDTO管理节点，这几个节点的名称，都是固定的。在responseDTO节点下的字段内容，各系统根据交易应答业务要素自己定义。

## 2.3.2.报文示例：

## 2.3.2.1.手机号码二次卡验证应答示例：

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
            <retCd>90000</retCd>
            <desc>交易成功</desc>
            <appCd>SMSS</appCd>
            <wrapperFailDetailMessage></wrapperFailDetailMessage>
        </status>
    </header>
    <body>
        <response>
            <xfaceTradeDTO>
                <responseDTO>
                    <code>100</code>
                    <msg>提交成功</msg>
                    <serialNumber>20210224223850100138</serialNumber>
                    <data>
                        <result>1</result>
                        <message>用户入网日期小于或等于输入日期</message>
                        <isTrans>0</isTrans>
                        <orignOpe>1</orignOpe>
                        <realOpe>1</realOpe>
                    </data>
                </responseDTO>
            </xfaceTradeDTO>
        </response>
    </body>
</transaction>
```
## 3.4.错误代码

| 网关错误代码 | 错误描述             | 备注              |
| ------------ | -------------------- | ----------------- |
| 00            | 查询成功             |                   |
| 3000         |                      |                   |
| 3001         | 报文要素不够         |                   |
| 3002         | 解析报文错误         |                   |
| 3003         | 唯一序号重复         |                   |
| 3004         | 报文超长             |                   |
| 3005         | 报文长度错误         |                   |






