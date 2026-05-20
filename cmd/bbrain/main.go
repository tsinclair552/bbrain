package main

import (
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"sync/atomic"
	"syscall"
	"time"
)

func main() {
	port := flag.Int("port", 8080, "port to serve on")
	noOpen := flag.Bool("no-open", false, "don't open browser")
	flag.Parse()

	addr := fmt.Sprintf(":%d", *port)

	execDir := filepath.Dir(os.Args[0])
	webDir := filepath.Join(execDir, "web")
	if _, err := os.Stat(webDir); os.IsNotExist(err) {
		webDir = filepath.Join(execDir, "..", "Resources", "web")
	}
	if _, err := os.Stat(webDir); os.IsNotExist(err) {
		webDir = "web"
	}

	var lastHeartbeat atomic.Int64
	lastHeartbeat.Store(time.Now().UnixMilli())

	mux := http.NewServeMux()

	mux.Handle("/", http.FileServer(http.Dir(webDir)))

	mux.HandleFunc("/heartbeat", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		lastHeartbeat.Store(time.Now().UnixMilli())
		w.WriteHeader(http.StatusOK)
	})

	mux.HandleFunc("/shutdown", func(w http.ResponseWriter, r *http.Request) {
		fmt.Println("Browser closed. Shutting down in 2s...")
		w.WriteHeader(http.StatusOK)
		go func() {
			time.Sleep(2 * time.Second)
			os.Exit(0)
		}()
	})

	server := &http.Server{Addr: addr, Handler: mux}

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-sigCh
		fmt.Println("\nShutting down...")
		os.Exit(0)
	}()

	go func() {
		ticker := time.NewTicker(500 * time.Millisecond)
		defer ticker.Stop()
		for range ticker.C {
			if time.Since(time.UnixMilli(lastHeartbeat.Load())) > 2*time.Second {
				fmt.Println("Heartbeat timeout. Shutting down...")
				time.Sleep(2 * time.Second)
				os.Exit(0)
			}
		}
	}()

	if !*noOpen {
		url := fmt.Sprintf("http://localhost:%d", *port)
		if err := exec.Command("open", url).Start(); err != nil {
			fmt.Fprintf(os.Stderr, "Failed to open browser: %v\n", err)
		}
	}

	fmt.Printf("Brian's Brain running at http://localhost:%d\n", *port)
	fmt.Println("Press Ctrl+C to quit")
	if err := server.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}
