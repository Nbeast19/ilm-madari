import AppKit
import WebKit

@MainActor
final class Reader: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, WKDownloadDelegate {
    var window: NSWindow!
    var web: WKWebView!
    let root = Bundle.main.resourceURL!.appendingPathComponent("Library", isDirectory: true).standardizedFileURL
    let testing = ProcessInfo.processInfo.arguments.contains("--self-test")
    func applicationDidFinishLaunching(_ notification: Notification) {
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "ilmCopy")
        config.userContentController.add(self, name: "ilmLanguage")
        if testing { config.websiteDataStore = .nonPersistent() }
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = true
        window = NSWindow(contentRect: NSRect(x:0,y:0,width:1250,height:825),styleMask:[.titled,.closable,.miniaturizable,.resizable],backing:.buffered,defer:false)
        window.contentView = web
        window.title = "Ilm madari"
        window.minSize = NSSize(width:375,height:515)
        window.isReleasedWhenClosed = false
        window.center()
        let menu = NSMenu()
        func group(_ title: String) -> NSMenu {
            let item = NSMenuItem()
            menu.addItem(item)
            let sub = NSMenu(title:title)
            item.submenu = sub
            return sub
        }
        group("Ilm madari").addItem(withTitle:"Quit Ilm madari",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        let edit = group("Edit")
        for (title,key,act) in [("Undo","z","undo:"),("Cut","x","cut:"),("Copy","c","copy:"),("Paste","v","paste:"),("Select All","a","selectAll:")] {
            edit.addItem(withTitle:title,action:Selector(act),keyEquivalent:key)
        }
        let view = group("View")
        for (title,key,act) in [("Library","1",#selector(home)),("Back","[",#selector(previous)),("Forward","]",#selector(next)),("Search","f",#selector(search)),("Reload","r",#selector(reload))] {
            view.addItem(withTitle:title,action:act,keyEquivalent:key).target = self
        }
        view.addItem(withTitle:"Close",action:#selector(NSWindow.performClose(_:)),keyEquivalent:"w")
        NSApp.mainMenu = menu
        if !testing {
            window.setFrameAutosaveName("IlmMain")
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps:true)
        } else {
            DispatchQueue.main.asyncAfter(deadline:.now()+65) { print("Smoke test timeout");exit(2) }
        }
        web.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo:root)
    }
    @objc func home(){ web.evaluateJavaScript("location.hash='bosh'") }
    @objc func previous(){if web.canGoBack { web.goBack() }}
    @objc func next(){if web.canGoForward { web.goForward() }}
    @objc func search(){ web.evaluateJavaScript("location.hash='izlash';document.querySelector('#q')?.focus()") }
    @objc func reload(){ web.reload() }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool{true}
    func local(_ url:URL)->Bool{
        url.isFileURL && url.resolvingSymlinksInPath().standardizedFileURL.path.hasPrefix(root.resolvingSymlinksInPath().path + "/")
    }
    func userContentController(_ controller: WKUserContentController,didReceive message:WKScriptMessage){
        guard message.frameInfo.isMainFrame,let url=message.frameInfo.request.url,local(url),let text=message.body as? String else{return}
        if message.name == "ilmLanguage" {
            let labels = text == "uz" ? ["Ilm madaridan chiqish","Tahrir","Bekor qilish","Kesish","Nusxa olish","Joylash","Hammasini tanlash","Ko‘rinish","Kutubxona","Orqaga","Oldinga","Qidiruv","Yangilash","Yopish"] :
                text == "ar" ? ["إنهاء مدار العلم","تحرير","تراجع","قص","نسخ","لصق","تحديد الكل","عرض","المكتبة","رجوع","تقدم","بحث","إعادة التحميل","إغلاق"] :
                ["Quit Ilm madari","Edit","Undo","Cut","Copy","Paste","Select All","View","Library","Back","Forward","Search","Reload","Close"]
            if let bar=NSApp.mainMenu,bar.items.count>=3 {
                bar.items[0].submenu?.items.first?.title=labels[0]
                for (idx,start) in [(1,1),(2,7)] {
                    bar.items[idx].title=labels[start]
                    bar.items[idx].submenu?.title=labels[start]
                    for (i,item) in (bar.items[idx].submenu?.items ?? []).enumerated() where i < (idx==1 ? 5:6) {
                        item.title=labels[start+1+i]
                    }
                }
            }
            return
        }
        guard message.name=="ilmCopy" else{return}
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(text,forType:.string)
    }
    func webView(_ webView: WKWebView, decidePolicyFor nav:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void){
        guard let url=nav.request.url else{decisionHandler(.cancel);return}
        if nav.shouldPerformDownload && ["blob","data"].contains(url.scheme ?? "") {decisionHandler(.download);return}
        if local(url) && url.pathExtension.lowercased()=="html" { decisionHandler(.allow);return }
        if (local(url) && url.pathExtension.lowercased()=="pdf") || url.scheme=="https" {
            if !testing { NSWorkspace.shared.open(url) }
        }
        decisionHandler(.cancel)
    }
    func webView(_ webView: WKWebView,navigationAction: WKNavigationAction,didBecome download:WKDownload){download.delegate=self}
    func download(_ download:WKDownload,decideDestinationUsing response:URLResponse,suggestedFilename:String,completionHandler:@escaping(URL?)->Void){
        let panel=NSSavePanel()
        panel.nameFieldStringValue=(suggestedFilename as NSString).lastPathComponent
        panel.beginSheetModal(for:window){outcome in completionHandler(outcome == .OK ? panel.url:nil)}
    }
    func webView(_ webView: WKWebView,didFinish navigation:WKNavigation!){
        guard testing else{return}
        let check = """
        async function waitFor(s) {
          for(const start=Date.now();Date.now()-start<10000;){if(document.querySelector(s))return;await new Promise(r=>setTimeout(r,25))}
          throw Error(s+' '+document.body.innerText.slice(0,110))
        }
        await waitFor('.planet')
        const planets=document.querySelectorAll('.planet img').length
        document.querySelector('[data-lang=uz]').click()
        location.hash='tarmoq'
        await waitFor('#web')
        await waitFor('#tour')
        document.querySelector('#tour').click()
        await waitFor('#nextBand')
        const n=document.querySelector('#caption').innerText
        location.hash='tarmoq/3320'
        await waitFor('#profile')
        if(!document.querySelector('#lens').hidden)throw Error('Unexpected overlay')
        document.querySelector('#profile').click()
        await waitFor('#refs summary')
        const netSize=people.length
        if(atlas.total!==280404||atlas.chains!==299553||netSize!==12841 || graph.e.length!==46513*4)throw Error('Graph incomplete')
        location.hash='imom'
        await waitFor('#authorList a')
        if(document.querySelectorAll('#authorList a').length!==27)throw Error('Imams')
        location.hash='safar/484'
        await waitFor('#citycard')
        await waitFor('#j-c')
        location.hash='kitob/6/14'
        await waitFor('.chain')
        document.querySelector('.chain').open=true
        await waitFor('.chainMap .nd')
        location.hash='read/review'
        await waitFor('#supp article')
        location.hash='read/quiz'
        await waitFor('[data-answer]')
        location.hash='joy'
        await waitFor('#globe canvas')
        location.hash='davr'
        await waitFor('#chron canvas')
        location.hash='izlash/smart/namoz'
        await waitFor('#found article')
        location.hash='quron/2/255'
        await waitFor('#rquron-2-255')
        document.querySelector('article .mark').click()
        location.hash='daftar'
        await waitFor('.entry')
        location.hash='hadis/0/1'
        await waitFor('article')
        location.hash='dars'
        await waitFor('#list a')
        const pdf=document.querySelectorAll('#list a').length
        if(planets!==7||pdf!==151||!n.length)throw Error('Incomplete')
        return [planets,n,pdf,atlas.total,netSize].join(' / ')
        """
        web.callAsyncJavaScript(check,arguments:[:],in:nil,in:.page){ result in
            switch result {
            case .success(let value):print("PASS",value as Any);exit(0)
            case .failure(let error):print(error);exit(1)
            }
        }
    }
}
MainActor.assumeIsolated {
let app=NSApplication.shared
let reader=Reader()
app.delegate=reader
app.setActivationPolicy(reader.testing ? .accessory : .regular)
withExtendedLifetime(reader){app.run()}
}

